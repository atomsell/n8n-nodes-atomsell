import type {
	IDataObject,
	IExecuteFunctions,
	IHookFunctions,
	ILoadOptionsFunctions,
	IN8nHttpFullResponse,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, sleep } from 'n8n-workflow';

export const CREDENTIAL = 'atomSellApi';

const ACTION_VERSION = 'v1';
const PAGE_SIZE = 100;
const DEFAULT_MAX_WAIT_MINUTES = 30;
const WAIT_MARGIN_MS = 1000;
const WAIT_SLICE_MS = 5000;
const WAIT_HINT =
	"The profile was still busy when the wait ran out. Raise 'Max Wait for a Busy Profile (Minutes)' in the node's options, or run this later.";
const INVALID_FIELDS = 'The request has invalid fields';

type Context = IExecuteFunctions | IHookFunctions | ILoadOptionsFunctions;

interface Problem {
	title?: string;
	detail?: string;
	earliestEligibleAt?: string;
	errors?: Array<{ path?: unknown; message?: string }>;
}

interface Page {
	items: IDataObject[];
	cursor: string | null;
}

export async function invokeAction(
	this: Context,
	action: string,
	input: IDataObject,
	itemIndex?: number,
): Promise<IDataObject> {
	const credentials = await this.getCredentials(CREDENTIAL);
	const baseUrl = String(credentials.baseUrl).replace(/\/+$/, '');
	const waitUntil = Date.now() + maxWait.call(this, itemIndex);

	for (;;) {
		let response: IN8nHttpFullResponse;
		try {
			response = (await this.helpers.httpRequestWithAuthentication.call(this, CREDENTIAL, {
				method: 'POST',
				url: `${baseUrl}/v1/actions/${action}/${ACTION_VERSION}`,
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(input),
				json: true,
				returnFullResponse: true,
				ignoreHttpStatusErrors: true,
			})) as IN8nHttpFullResponse;
		} catch (error) {
			throw new NodeApiError(this.getNode(), error as JsonObject, {
				message: 'AtomSell could not be reached',
				description: `Check the 'Base URL' of the credential and that ${baseUrl} is reachable from n8n, then try again`,
				itemIndex,
			});
		}

		if (response.statusCode < 400) return response.body as IDataObject;

		const problem = toProblem(response.body);
		const delay = waitDelay(response.statusCode, problem, response.headers as IDataObject);

		const cancelled = (this as IExecuteFunctions).getExecutionCancelSignal?.()?.aborted;

		if (delay !== undefined && !cancelled && Date.now() + delay <= waitUntil) {
			await waitFor.call(this, delay);
			continue;
		}

		const fields = fieldProblems(problem);

		const shown = (
			fields.length
				? Object.fromEntries(
						Object.entries(response.body as JsonObject).filter(([key]) => key !== 'detail'),
					)
				: response.body
		) as JsonObject;

		throw new NodeApiError(this.getNode(), shown, {
			message:
				(fields.length === 1 ? fields[0] : fields.length ? INVALID_FIELDS : problem.detail) ??
				problem.title ??
				`AtomSell answered ${response.statusCode}`,
			description:
				fields.length > 1 ? fields.join('\n') : delay !== undefined ? WAIT_HINT : undefined,
			httpCode: String(response.statusCode),
			itemIndex,
		});
	}
}

function maxWait(this: Context, itemIndex?: number): number {
	if (itemIndex === undefined) return 0;

	const minutes = (this as IExecuteFunctions).getNodeParameter(
		'options.maxWaitMinutes',
		itemIndex,
		DEFAULT_MAX_WAIT_MINUTES,
	) as number;

	return minutes * 60_000;
}

function waitDelay(statusCode: number, problem: Problem, headers: IDataObject): number | undefined {
	if (statusCode !== 429 || !problem.earliestEligibleAt) return undefined;

	const eligibleAt = Date.parse(problem.earliestEligibleAt);
	const answeredAt = Date.parse(String(headers?.['date']));
	if (Number.isNaN(eligibleAt)) return undefined;

	return (
		Math.max(0, eligibleAt - (Number.isNaN(answeredAt) ? Date.now() : answeredAt)) + WAIT_MARGIN_MS
	);
}

async function waitFor(this: Context, duration: number): Promise<void> {
	const until = Date.now() + duration;

	while (Date.now() < until) {
		if ((this as IExecuteFunctions).getExecutionCancelSignal?.()?.aborted) return;
		await sleep(Math.min(WAIT_SLICE_MS, until - Date.now()));
	}
}

export async function invokePagedAction(
	this: IExecuteFunctions,
	action: string,
	input: IDataObject,
	itemIndex: number,
	{ acceptsLimit = true }: { acceptsLimit?: boolean } = {},
): Promise<IDataObject[]> {
	const returnAll = this.getNodeParameter('returnAll', itemIndex, false) as boolean;
	const limit = returnAll ? Infinity : (this.getNodeParameter('limit', itemIndex, 50) as number);

	const items: IDataObject[] = [];
	let cursor: string | undefined;

	do {
		const page = (await invokeAction.call(
			this,
			action,
			{
				...input,
				...(cursor ? { cursor } : {}),
				...(acceptsLimit ? { limit: Math.min(PAGE_SIZE, limit - items.length) } : {}),
			},
			itemIndex,
		)) as unknown as Page;

		items.push(...page.items);
		cursor = page.items.length ? (page.cursor ?? undefined) : undefined;
	} while (cursor && items.length < limit);

	return items.slice(0, limit);
}

export function compact(input: IDataObject): IDataObject {
	const output: IDataObject = {};

	for (const [key, value] of Object.entries(input)) {
		if (value === undefined || value === null || value === '') continue;

		if (Array.isArray(value)) {
			if (value.length) output[key] = value;
			continue;
		}

		if (typeof value === 'object') {
			const nested = compact(value as IDataObject);
			if (Object.keys(nested).length) output[key] = nested;
			continue;
		}

		output[key] = value;
	}

	return output;
}

function toProblem(body: unknown): Problem {
	const problem = Array.isArray(body) ? body[0] : body;

	return problem && typeof problem === 'object' ? (problem as Problem) : {};
}

function fieldProblems({ errors }: Problem): string[] {
	if (!Array.isArray(errors)) return [];

	return errors
		.filter((error) => error?.message)
		.map((error) => {
			const path = Array.isArray(error.path) ? error.path.join('.') : error.path;
			return path ? `'${String(path)}': ${error.message}` : String(error.message);
		});
}
