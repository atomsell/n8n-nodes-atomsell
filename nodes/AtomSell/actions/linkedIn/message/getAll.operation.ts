import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';

import { invokePagedAction } from '../../../transport';
import { pagingProperties, toItems } from '../../common';
import { chatIdProperty, getProfileId } from '../common';

export const properties: INodeProperties[] = [chatIdProperty, ...pagingProperties];

export async function execute(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	const messages = await invokePagedAction.call(
		this,
		'linkedin_list_messages',
		{
			profileId: getProfileId.call(this, itemIndex),
			chatId: this.getNodeParameter('chatId', itemIndex) as string,
		},
		itemIndex,
	);

	return toItems.call(this, messages, itemIndex);
}
