import type { INodeProperties } from 'n8n-workflow';

import { forOperation } from '../../common';
import * as get from './get.operation';
import * as getAll from './getAll.operation';

export const operation: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: { resource: ['linkedInChat'] } },
	options: [
		{
			name: 'Get',
			value: 'get',
			action: 'Get chat',
			description: 'Retrieve a chat with its participants',
		},
		{
			name: 'Get Many',
			value: 'getAll',
			action: 'Get many chats',
			description: 'Retrieve a list of chats, most recently active first',
		},
	],
	default: 'getAll',
};

export const properties: INodeProperties[] = [
	...forOperation('linkedInChat', 'get', get.properties),
	...forOperation('linkedInChat', 'getAll', getAll.properties),
];

export const operations = {
	get: get.execute,
	getAll: getAll.execute,
};
