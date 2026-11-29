import type { INodeProperties } from 'n8n-workflow';

import { forOperation } from '../../common';
import * as getAll from './getAll.operation';

export const operation: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: { resource: ['linkedInSearchParameter'] } },
	options: [
		{
			name: 'Get Many',
			value: 'getAll',
			action: 'Get many search parameters',
			description:
				'Retrieve a list of search parameters: the IDs that search filters take, such as locations or companies',
		},
	],
	default: 'getAll',
};

export const properties: INodeProperties[] = [
	...forOperation('linkedInSearchParameter', 'getAll', getAll.properties),
];

export const operations = {
	getAll: getAll.execute,
};
