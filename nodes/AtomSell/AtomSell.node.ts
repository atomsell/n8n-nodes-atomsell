import type {
	IExecuteFunctions,
	INodeExecutionData,
	INodeProperties,
	INodePropertyOptions,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

import type { Operations } from './actions/common';
import * as linkedIn from './actions/linkedIn';
import * as listSearch from './methods/listSearch';
import { CREDENTIAL } from './transport';

const operations: Operations = {
	...linkedIn.operations,
};

const resources: INodePropertyOptions[] = [
	{ name: 'LinkedIn Chat', value: 'linkedInChat' },
	{ name: 'LinkedIn Company', value: 'linkedInCompany' },
	{ name: 'LinkedIn Connection', value: 'linkedInConnection' },
	{ name: 'LinkedIn Connection Request', value: 'linkedInConnectionRequest' },
	{ name: 'LinkedIn InMail Balance', value: 'linkedInInmailBalance' },
	{ name: 'LinkedIn Message', value: 'linkedInMessage' },
	{ name: 'LinkedIn Person', value: 'linkedInPerson' },
	{ name: 'LinkedIn Post', value: 'linkedInPost' },
	{ name: 'LinkedIn Search Parameter', value: 'linkedInSearchParameter' },
];

function subtitle(properties: INodeProperties[]): string {
	const labels: Record<string, string> = {};

	for (const property of properties) {
		if (property.name !== 'operation') continue;

		for (const resource of (property.displayOptions?.show?.['resource'] ?? []) as string[]) {
			const resourceName = resources.find(({ value }) => value === resource)?.name ?? resource;

			for (const option of (property.options ?? []) as INodePropertyOptions[]) {
				labels[`${resource}/${option.value}`] = `${option.name}: ${resourceName}`;
			}
		}
	}

	return `={{ (${JSON.stringify(labels)})[$parameter["resource"] + "/" + $parameter["operation"]] }}`;
}

function requireValues(
	this: IExecuteFunctions,
	resource: string,
	operation: string,
	itemIndex: number,
): void {
	const shown = (property: INodeProperties) => {
		const { resource: resources, operation: operations, ...others } =
			property.displayOptions?.show ?? {};

		return (
			(!resources || resources.includes(resource)) &&
			(!operations || operations.includes(operation)) &&
			Object.entries(others).every(([name, values]) =>
				(values as unknown[]).includes(this.getNodeParameter(name, itemIndex, null)),
			)
		);
	};

	for (const property of linkedIn.description) {
		if (!property.required || property.type !== 'string' || !shown(property)) continue;

		const value = this.getNodeParameter(property.name, itemIndex, '');
		if (value === undefined || value === null || String(value).trim() === '') {
			throw new NodeOperationError(this.getNode(), `Enter a value for '${property.displayName}'`, {
				itemIndex,
			});
		}
	}
}

export class AtomSell implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'AtomSell',
		name: 'atomSell',
		icon: { light: 'file:atomsell.svg', dark: 'file:atomsell.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: subtitle(linkedIn.description),
		description: 'Search LinkedIn, read profiles and posts, connect and message through AtomSell',
		defaults: {
			name: 'AtomSell',
		},
		usableAsTool: undefined,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: CREDENTIAL,
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: resources,
				default: 'linkedInPerson',
			},
			...linkedIn.description,
			{
				displayName: 'Options',
				name: 'options',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				options: [
					{
						displayName: 'Max Wait for a Busy Profile (Minutes)',
						name: 'maxWaitMinutes',
						type: 'number',
						typeOptions: { minValue: 0 },
						default: 30,
						description:
							'How long the node may wait for the profile to become available before it stops. Defaults to 30. Set to 0 to never wait.',
					},
				],
			},
		],
	};

	methods = { listSearch };

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
			try {
				const resource = this.getNodeParameter('resource', itemIndex) as string;
				const operation = this.getNodeParameter('operation', itemIndex) as string;

				const execute = operations[resource]?.[operation];
				if (!execute) {
					throw new NodeOperationError(
						this.getNode(),
						`The operation '${operation}' is not supported for the resource '${resource}'`,
						{ itemIndex },
					);
				}

				requireValues.call(this, resource, operation, itemIndex);

				returnData.push(...(await execute.call(this, itemIndex)));
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: (error as Error).message },
						pairedItem: { item: itemIndex },
					});
					continue;
				}

				throw error instanceof NodeApiError || error instanceof NodeOperationError
					? error
					: new NodeOperationError(this.getNode(), error as Error, { itemIndex });
			}
		}

		return [returnData];
	}
}
