import type { INodeProperties } from 'n8n-workflow';

import { forOperation } from '../../common';
import * as getAll from './getAll.operation';
import * as getAttachment from './getAttachment.operation';
import * as send from './send.operation';

export const operation: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: { resource: ['linkedInMessage'] } },
	options: [
		{
			name: 'Get Attachment',
			value: 'getAttachment',
			action: 'Get attachment of message',
			description: 'Download a file attached to a message',
		},
		{
			name: 'Get Many',
			value: 'getAll',
			action: 'Get many messages',
			description: 'Retrieve a list of messages in a chat, newest first',
		},
		{
			name: 'Send',
			value: 'send',
			action: 'Send message',
			description: 'Send a message or an InMail to a person or into a chat',
		},
	],
	default: 'send',
};

export const properties: INodeProperties[] = [
	...forOperation('linkedInMessage', 'getAll', getAll.properties),
	...forOperation('linkedInMessage', 'getAttachment', getAttachment.properties),
	...forOperation('linkedInMessage', 'send', send.properties),
];

export const operations = {
	getAll: getAll.execute,
	getAttachment: getAttachment.execute,
	send: send.execute,
};
