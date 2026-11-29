import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';

import { invokePagedAction } from '../../../transport';
import { pagingProperties, toItems } from '../../common';
import { getProfileId } from '../common';

export const properties: INodeProperties[] = [
	...pagingProperties,
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		options: [
			{
				displayName: 'Unread Only',
				name: 'unreadOnly',
				type: 'boolean',
				default: true,
				description: 'Whether to return only chats with unread messages',
			},
		],
	},
];

export async function execute(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	const unreadOnly = this.getNodeParameter(
		'additionalFields.unreadOnly',
		itemIndex,
		false,
	) as boolean;

	const chats = await invokePagedAction.call(
		this,
		'linkedin_list_chats',
		{
			profileId: getProfileId.call(this, itemIndex),
			...(unreadOnly ? { unreadOnly } : {}),
		},
		itemIndex,
	);

	return toItems.call(this, chats, itemIndex);
}
