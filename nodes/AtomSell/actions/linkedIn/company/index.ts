import type { INodeProperties } from 'n8n-workflow';

import { forOperation } from '../../common';
import * as get from './get.operation';
import * as search from './search.operation';

export const operation: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: { resource: ['linkedInCompany'] } },
	options: [
		{
			name: 'Get',
			value: 'get',
			action: 'Get company',
			description: 'Retrieve a company page',
		},
		{
			name: 'Search',
			value: 'search',
			action: 'Search companies',
			description: 'Find companies by keywords and filters',
		},
	],
	default: 'get',
};

export const properties: INodeProperties[] = [
	...forOperation('linkedInCompany', 'get', get.properties),
	...forOperation('linkedInCompany', 'search', search.properties),
];

export const operations = {
	get: get.execute,
	search: search.execute,
};
