import type { INodeProperties } from 'n8n-workflow';

import { forOperation } from '../../common';
import * as get from './get.operation';

export const operation: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: { resource: ['linkedInInmailBalance'] } },
	options: [
		{
			name: 'Get',
			value: 'get',
			action: 'Get inmail balance',
			description: 'Retrieve the InMail credits left on the profile',
		},
	],
	default: 'get',
};

export const properties: INodeProperties[] = [
	...forOperation('linkedInInmailBalance', 'get', get.properties),
];

export const operations = {
	get: get.execute,
};
