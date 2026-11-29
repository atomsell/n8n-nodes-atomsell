import type { INodeProperties } from 'n8n-workflow';

import { forOperation } from '../../common';
import * as get from './get.operation';
import * as getComments from './getComments.operation';
import * as getReactions from './getReactions.operation';
import * as search from './search.operation';

export const operation: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: { resource: ['linkedInPerson'] } },
	options: [
		{
			name: 'Get',
			value: 'get',
			action: 'Get person',
			description: "Retrieve a person's profile, with the sections you choose",
		},
		{
			name: 'Get Many Comments',
			value: 'getComments',
			action: 'Get many comments of person',
			description: 'List the comments a person wrote, newest first',
		},
		{
			name: 'Get Many Reactions',
			value: 'getReactions',
			action: 'Get many reactions of person',
			description: 'List the reactions a person left on posts, newest first',
		},
		{
			name: 'Search',
			value: 'search',
			action: 'Search people',
			description: 'Find people by keywords and filters or by a search URL',
		},
	],
	default: 'get',
};

export const properties: INodeProperties[] = [
	...forOperation('linkedInPerson', 'get', get.properties),
	...forOperation('linkedInPerson', 'getComments', getComments.properties),
	...forOperation('linkedInPerson', 'getReactions', getReactions.properties),
	...forOperation('linkedInPerson', 'search', search.properties),
];

export const operations = {
	get: get.execute,
	getComments: getComments.execute,
	getReactions: getReactions.execute,
	search: search.execute,
};
