import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';

import { invokeAction } from '../../../transport';
import { toItems } from '../../common';
import { chatIdProperty, getProfileId } from '../common';

export const properties: INodeProperties[] = [chatIdProperty];

export async function execute(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	const chat = await invokeAction.call(
		this,
		'linkedin_get_chat',
		{
			profileId: getProfileId.call(this, itemIndex),
			chatId: this.getNodeParameter('chatId', itemIndex) as string,
		},
		itemIndex,
	);

	return toItems.call(this, chat, itemIndex);
}
