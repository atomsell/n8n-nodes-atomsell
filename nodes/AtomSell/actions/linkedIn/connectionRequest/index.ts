import type { INodeProperties } from 'n8n-workflow';

import { forOperation } from '../../common';
import * as accept from './accept.operation';
import * as decline from './decline.operation';
import * as getAll from './getAll.operation';
import * as send from './send.operation';
import * as withdraw from './withdraw.operation';

export const operation: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: { resource: ['linkedInConnectionRequest'] } },
	options: [
		{
			name: 'Accept',
			value: 'accept',
			action: 'Accept connection request',
			description: 'Accept a connection request the profile received',
		},
		{
			name: 'Decline',
			value: 'decline',
			action: 'Decline connection request',
			description: 'Decline a connection request the profile received',
		},
		{
			name: 'Get Many',
			value: 'getAll',
			action: 'Get many connection requests',
			description: 'Retrieve a list of pending connection requests, sent or received',
		},
		{
			name: 'Send',
			value: 'send',
			action: 'Send connection request',
			description: 'Send a connection request to a person, with an optional note',
		},
		{
			name: 'Withdraw',
			value: 'withdraw',
			action: 'Withdraw connection request',
			description: 'Withdraw a connection request the profile sent',
		},
	],
	default: 'send',
};

export const properties: INodeProperties[] = [
	...forOperation('linkedInConnectionRequest', 'accept', accept.properties),
	...forOperation('linkedInConnectionRequest', 'decline', decline.properties),
	...forOperation('linkedInConnectionRequest', 'getAll', getAll.properties),
	...forOperation('linkedInConnectionRequest', 'send', send.properties),
	...forOperation('linkedInConnectionRequest', 'withdraw', withdraw.properties),
];

export const operations = {
	accept: accept.execute,
	decline: decline.execute,
	getAll: getAll.execute,
	send: send.execute,
	withdraw: withdraw.execute,
};
