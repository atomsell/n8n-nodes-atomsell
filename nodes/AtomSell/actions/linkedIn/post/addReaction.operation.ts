import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';

import { invokeAction } from '../../../transport';
import { toItems } from '../../common';
import { getProfileId, postIdProperty } from '../common';

export const properties: INodeProperties[] = [
	postIdProperty,
	{
		displayName: 'Reaction',
		name: 'type',
		type: 'options',
		options: [
			{ name: 'Celebrate', value: 'celebrate' },
			{ name: 'Funny', value: 'funny' },
			{ name: 'Insightful', value: 'insightful' },
			{ name: 'Like', value: 'like' },
			{ name: 'Love', value: 'love' },
			{ name: 'Support', value: 'support' },
		],
		default: 'like',
	},
];

export async function execute(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	await invokeAction.call(
		this,
		'linkedin_add_reaction',
		{
			profileId: getProfileId.call(this, itemIndex),
			postId: this.getNodeParameter('postId', itemIndex) as string,
			type: this.getNodeParameter('type', itemIndex) as string,
		},
		itemIndex,
	);

	return toItems.call(this, { success: true }, itemIndex);
}
