import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';

import { invokePagedAction } from '../../../transport';
import { pagingProperties, toItems } from '../../common';
import { getProfileId } from '../common';

export const properties: INodeProperties[] = [
	{
		displayName: 'Direction',
		name: 'direction',
		type: 'options',
		options: [
			{
				name: 'Received',
				value: 'received',
				description: 'Requests waiting for the profile to answer',
			},
			{
				name: 'Sent',
				value: 'sent',
				description: 'Requests the profile sent that are still pending',
			},
		],
		default: 'received',
	},
	...pagingProperties,
];

export async function execute(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	const requests = await invokePagedAction.call(
		this,
		'linkedin_list_connection_requests',
		{
			profileId: getProfileId.call(this, itemIndex),
			direction: this.getNodeParameter('direction', itemIndex) as string,
		},
		itemIndex,
	);

	return toItems.call(this, requests, itemIndex);
}
