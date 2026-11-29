import type { INodeProperties } from 'n8n-workflow';

import { forOperation } from '../../common';
import * as addComment from './addComment.operation';
import * as addReaction from './addReaction.operation';
import * as create from './create.operation';
import * as get from './get.operation';
import * as getAll from './getAll.operation';
import * as getComments from './getComments.operation';
import * as getReactions from './getReactions.operation';
import * as search from './search.operation';

export const operation: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: { resource: ['linkedInPost'] } },
	options: [
		{
			name: 'Add Comment',
			value: 'addComment',
			action: 'Add comment to post',
			description: 'Comment on a post or reply to one of its comments',
		},
		{
			name: 'Add Reaction',
			value: 'addReaction',
			action: 'Add reaction to post',
			description: 'React to a post',
		},
		{
			name: 'Create',
			value: 'create',
			action: 'Create post',
			description: 'Create a new post on behalf of the profile',
		},
		{
			name: 'Get',
			value: 'get',
			action: 'Get post',
			description: 'Retrieve a post',
		},
		{
			name: 'Get Many',
			value: 'getAll',
			action: 'Get many posts',
			description: 'Retrieve a list of posts by a person or a company, newest first',
		},
		{
			name: 'Get Many Comments',
			value: 'getComments',
			action: 'Get many comments of post',
			description: 'List the comments on a post',
		},
		{
			name: 'Get Many Reactions',
			value: 'getReactions',
			action: 'Get many reactions of post',
			description: 'List the reactions on a post',
		},
		{
			name: 'Search',
			value: 'search',
			action: 'Search posts',
			description: 'Find posts by keywords and filters',
		},
	],
	default: 'getAll',
};

export const properties: INodeProperties[] = [
	...forOperation('linkedInPost', 'addComment', addComment.properties),
	...forOperation('linkedInPost', 'addReaction', addReaction.properties),
	...forOperation('linkedInPost', 'create', create.properties),
	...forOperation('linkedInPost', 'get', get.properties),
	...forOperation('linkedInPost', 'getAll', getAll.properties),
	...forOperation('linkedInPost', 'getComments', getComments.properties),
	...forOperation('linkedInPost', 'getReactions', getReactions.properties),
	...forOperation('linkedInPost', 'search', search.properties),
];

export const operations = {
	addComment: addComment.execute,
	addReaction: addReaction.execute,
	create: create.execute,
	get: get.execute,
	getAll: getAll.execute,
	getComments: getComments.execute,
	getReactions: getReactions.execute,
	search: search.execute,
};
