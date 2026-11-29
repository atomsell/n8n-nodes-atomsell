import type {
	IDataObject,
	IHookFunctions,
	INodeType,
	INodeTypeDescription,
	IWebhookFunctions,
	IWebhookResponseData,
} from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';

import { CREDENTIAL, invokeAction } from './transport';

const WEBHOOK_NAME = 'default';
const EVENTS_PARAMETER = 'events';
const EVENT_MESSAGE_RECEIVED = 'message.received';
const EVENT_NAMES: Record<string, string> = { [EVENT_MESSAGE_RECEIVED]: 'Message Received' };

interface Webhook {
	webhookId: number;
	url: string;
	events: string[];
}

async function findWebhook(this: IHookFunctions): Promise<Webhook | undefined> {
	const webhookId = this.getWorkflowStaticData('node')['webhookId'];
	if (webhookId === undefined) return undefined;

	const { items } = await invokeAction.call(this, 'list_webhooks', {});

	return (items as unknown as Webhook[]).find((webhook) => webhook.webhookId === webhookId);
}

async function deleteWebhook(this: IHookFunctions): Promise<void> {
	const webhook = await findWebhook.call(this);
	if (webhook) await invokeAction.call(this, 'delete_webhook', { webhookId: webhook.webhookId });

	delete this.getWorkflowStaticData('node')['webhookId'];
}

export class AtomSellTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'AtomSell Trigger',
		name: 'atomSellTrigger',
		icon: { light: 'file:atomsell.svg', dark: 'file:atomsell.dark.svg' },
		group: ['trigger'],
		version: 1,
		subtitle: `={{ $parameter["events"].map((event) => (${JSON.stringify(EVENT_NAMES)})[event]).join(", ") }}`,
		description:
			'Starts the workflow when something happens in AtomSell, such as a reply from a lead',
		defaults: {
			name: 'AtomSell Trigger',
		},
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: CREDENTIAL,
				required: true,
			},
		],
		webhooks: [
			{
				name: WEBHOOK_NAME,
				httpMethod: 'POST',
				responseMode: 'onReceived',
				path: 'webhook',
			},
		],
		properties: [
			{
				displayName: 'Trigger On',
				name: EVENTS_PARAMETER,
				type: 'multiOptions',
				required: true,
				options: [
					{
						name: EVENT_NAMES[EVENT_MESSAGE_RECEIVED],
						value: EVENT_MESSAGE_RECEIVED,
						description:
							'A lead sent a message. Messages from people who are not saved as leads do not start the workflow.',
					},
				],
				default: [EVENT_MESSAGE_RECEIVED],
			},
			{
				displayName:
					"To reply in the same chat, add an AtomSell node with 'LinkedIn Message' and 'Send', set 'Send To' to 'Chat', and take the chat ID and the profile ID from this event",
				name: 'replyNotice',
				type: 'notice',
				default: '',
			},
		],
	};

	webhookMethods = {
		default: {
			async checkExists(this: IHookFunctions): Promise<boolean> {
				const webhook = await findWebhook.call(this);
				if (!webhook) return false;

				const events = this.getNodeParameter(EVENTS_PARAMETER) as string[];

				return (
					webhook.url === this.getNodeWebhookUrl(WEBHOOK_NAME) &&
					webhook.events.length === events.length &&
					events.every((event) => webhook.events.includes(event))
				);
			},

			async create(this: IHookFunctions): Promise<boolean> {
				await deleteWebhook.call(this);

				const webhook = (await invokeAction.call(this, 'create_webhook', {
					url: this.getNodeWebhookUrl(WEBHOOK_NAME) as string,
					events: this.getNodeParameter(EVENTS_PARAMETER) as string[],
				})) as unknown as Webhook;

				this.getWorkflowStaticData('node')['webhookId'] = webhook.webhookId;

				return true;
			},

			async delete(this: IHookFunctions): Promise<boolean> {
				await deleteWebhook.call(this);

				return true;
			},
		},
	};

	async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
		const event = this.getBodyData() as IDataObject;
		const events = this.getNodeParameter(EVENTS_PARAMETER) as string[];

		if (!events.includes(event['type'] as string)) return {};

		return {
			workflowData: [this.helpers.returnJsonArray(event)],
		};
	}
}
