import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';

import { compact, invokeAction } from '../../../transport';
import { toItems } from '../../common';
import { getProfileId } from '../common';

export const properties: INodeProperties[] = [
	{
		displayName: 'Text',
		name: 'text',
		type: 'string',
		typeOptions: { rows: 6 },
		required: true,
		default: '',
		description: 'The text of the post, at most 3000 characters',
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		options: [
			{
				displayName: 'Mentions',
				name: 'mentions',
				type: 'string',
				typeOptions: { multipleValues: true },
				default: [],
				placeholder: 'e.g. https://www.linkedin.com/in/nathan-smith',
				description:
					'The people to mention, each as a LinkedIn profile URL, public ID or the ID that a search returned',
			},
		],
	},
];

export async function execute(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	const mentions = this.getNodeParameter('additionalFields.mentions', itemIndex, []) as string[];

	const post = await invokeAction.call(
		this,
		'linkedin_create_post',
		compact({
			profileId: getProfileId.call(this, itemIndex),
			text: this.getNodeParameter('text', itemIndex) as string,
			mentions: mentions.filter(Boolean),
		}),
		itemIndex,
	);

	return toItems.call(this, post, itemIndex);
}
