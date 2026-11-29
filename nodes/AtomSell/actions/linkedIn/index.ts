import type { INodeProperties } from 'n8n-workflow';

import type { Operations } from '../common';
import * as chat from './chat';
import { PROFILE_PARAMETER } from './common';
import * as company from './company';
import * as connection from './connection';
import * as connectionRequest from './connectionRequest';
import * as inmailBalance from './inmailBalance';
import * as message from './message';
import * as person from './person';
import * as post from './post';
import * as searchParameter from './searchParameter';

export const operations: Operations = {
	linkedInChat: chat.operations,
	linkedInCompany: company.operations,
	linkedInConnection: connection.operations,
	linkedInConnectionRequest: connectionRequest.operations,
	linkedInInmailBalance: inmailBalance.operations,
	linkedInMessage: message.operations,
	linkedInPerson: person.operations,
	linkedInPost: post.operations,
	linkedInSearchParameter: searchParameter.operations,
};

const profileProperty: INodeProperties = {
	displayName: 'Profile',
	name: PROFILE_PARAMETER,
	type: 'resourceLocator',
	required: true,
	default: { mode: 'list', value: '' },
	description: 'The connected LinkedIn profile to act as',
	hint: 'Connect and manage profiles in your <a href="https://app.atomsell.ai/infrastructure?utm_source=n8n&utm_medium=node&utm_content=profile" target="_blank">AtomSell dashboard</a>',
	displayOptions: { show: { resource: Object.keys(operations) } },
	modes: [
		{
			displayName: 'From List',
			name: 'list',
			type: 'list',
			typeOptions: { searchListMethod: 'searchLinkedInProfiles', searchable: true },
		},
		{
			displayName: 'ID',
			name: 'id',
			type: 'string',
			validation: [
				{
					type: 'regex',
					properties: { regex: '^[1-9][0-9]*$', errorMessage: 'A profile ID is a positive number' },
				},
			],
		},
	],
};

const waitNotice: INodeProperties = {
	displayName: 'This node waits when the profile is busy, so a step can take a while to finish',
	name: 'waitNotice',
	type: 'notice',
	default: '',
	displayOptions: { show: { resource: Object.keys(operations) } },
};

export const description: INodeProperties[] = [
	chat.operation,
	company.operation,
	connection.operation,
	connectionRequest.operation,
	inmailBalance.operation,
	message.operation,
	person.operation,
	post.operation,
	searchParameter.operation,
	profileProperty,
	waitNotice,
	...chat.properties,
	...company.properties,
	...connection.properties,
	...connectionRequest.properties,
	...inmailBalance.properties,
	...message.properties,
	...person.properties,
	...post.properties,
	...searchParameter.properties,
];
