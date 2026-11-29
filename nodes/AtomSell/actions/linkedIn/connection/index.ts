import type { INodeProperties } from 'n8n-workflow';

import { forOperation } from '../../common';
import * as getAll from './getAll.operation';

export const operation: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: { resource: ['linkedInConnection'] } },
	options: [
		{
			name: 'Get Many',
			value: 'getAll',
			action: 'Get many connections',
			description: 'Retrieve a list of first-degree connections, newest first',
		},
	],
	default: 'getAll',
};

export const properties: INodeProperties[] = [
	...forOperation('linkedInConnection', 'getAll', getAll.properties),
];

export const operations = {
	getAll: getAll.execute,
};
