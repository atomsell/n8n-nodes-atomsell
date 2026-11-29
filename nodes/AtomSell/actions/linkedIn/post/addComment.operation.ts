import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';

import { compact, invokeAction } from '../../../transport';
import { toItems } from '../../common';
import { getProfileId, postIdProperty } from '../common';

export const properties: INodeProperties[] = [
	postIdProperty,
	{
		displayName: 'Text',
		name: 'text',
		type: 'string',
		typeOptions: { rows: 4 },
		required: true,
		default: '',
		description: 'The text of the comment',
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		options: [
			{
				displayName: 'Reply to Comment ID',
				name: 'replyToId',
				type: 'string',
				default: '',
				description:
					"The ID of the comment to reply to, as returned by the 'Get Many Comments' operation. Leave empty to comment on the post itself.",
			},
		],
	},
];

export async function execute(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	const comment = await invokeAction.call(
		this,
		'linkedin_add_comment',
		compact({
			profileId: getProfileId.call(this, itemIndex),
			postId: this.getNodeParameter('postId', itemIndex) as string,
			text: this.getNodeParameter('text', itemIndex) as string,
			replyToId: this.getNodeParameter('additionalFields.replyToId', itemIndex, '') as string,
		}),
		itemIndex,
	);

	return toItems.call(this, comment, itemIndex);
}
