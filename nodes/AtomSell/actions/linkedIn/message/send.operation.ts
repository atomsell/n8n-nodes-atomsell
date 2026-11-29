import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';

import { compact, invokeAction } from '../../../transport';
import { toItems } from '../../common';
import { chatIdProperty, getProfileId, personProperty } from '../common';

const SEND_TO_PERSON = 'person';
const SEND_TO_CHAT = 'chat';

export const properties: INodeProperties[] = [
	{
		displayName: 'Send To',
		name: 'sendTo',
		type: 'options',
		options: [
			{
				name: 'Chat',
				value: SEND_TO_CHAT,
				description: 'Send into an existing chat',
			},
			{
				name: 'Person',
				value: SEND_TO_PERSON,
				description: 'Message a person, in the existing chat with them or a new one',
			},
		],
		default: SEND_TO_PERSON,
	},
	{
		...personProperty,
		displayOptions: { show: { sendTo: [SEND_TO_PERSON] } },
	},
	{
		...chatIdProperty,
		displayOptions: { show: { sendTo: [SEND_TO_CHAT] } },
	},
	{
		displayName: 'Text',
		name: 'text',
		type: 'string',
		typeOptions: { rows: 4 },
		required: true,
		default: '',
		description: 'The text of the message',
	},
	{
		displayName: 'Send as InMail',
		name: 'inmail',
		type: 'boolean',
		default: false,
		description: 'Whether to send the message as InMail, for people who are not connected',
		displayOptions: { show: { sendTo: [SEND_TO_PERSON] } },
	},
	{
		displayName: 'Subject',
		name: 'subject',
		type: 'string',
		default: '',
		description: 'The subject of the InMail',
		displayOptions: { show: { sendTo: [SEND_TO_PERSON], inmail: [true] } },
	},
];

export async function execute(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	const toPerson = this.getNodeParameter('sendTo', itemIndex) === SEND_TO_PERSON;
	const inmail = toPerson && (this.getNodeParameter('inmail', itemIndex, false) as boolean);

	const sent = await invokeAction.call(
		this,
		'linkedin_send_message',
		compact({
			profileId: getProfileId.call(this, itemIndex),
			...(toPerson
				? { ref: this.getNodeParameter('person', itemIndex) as string }
				: { chatId: this.getNodeParameter('chatId', itemIndex) as string }),
			text: this.getNodeParameter('text', itemIndex) as string,
			...(inmail
				? { inmail, subject: this.getNodeParameter('subject', itemIndex, '') as string }
				: {}),
		}),
		itemIndex,
	);

	return toItems.call(this, sent, itemIndex);
}
