import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';

import { invokeAction } from '../../../transport';
import { toItems } from '../../common';
import { getProfileId, postIdProperty } from '../common';

export const properties: INodeProperties[] = [postIdProperty];

export async function execute(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	const post = await invokeAction.call(
		this,
		'linkedin_get_post',
		{
			profileId: getProfileId.call(this, itemIndex),
			id: this.getNodeParameter('postId', itemIndex) as string,
		},
		itemIndex,
	);

	return toItems.call(this, post, itemIndex);
}
