import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';

import { invokePagedAction } from '../../../transport';
import { pagingProperties, toItems } from '../../common';
import { companyProperty, getProfileId, personProperty } from '../common';

const AUTHOR_PERSON = 'person';
const AUTHOR_COMPANY = 'company';

export const properties: INodeProperties[] = [
	{
		displayName: 'Author',
		name: 'author',
		type: 'options',
		options: [
			{ name: 'Company', value: AUTHOR_COMPANY },
			{ name: 'Person', value: AUTHOR_PERSON },
		],
		default: AUTHOR_PERSON,
		description: 'Whose posts to list',
	},
	{
		...personProperty,
		displayOptions: { show: { author: [AUTHOR_PERSON] } },
	},
	{
		...companyProperty,
		displayOptions: { show: { author: [AUTHOR_COMPANY] } },
	},
	...pagingProperties,
];

export async function execute(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	const author = this.getNodeParameter('author', itemIndex) as string;

	const posts = await invokePagedAction.call(
		this,
		'linkedin_list_posts',
		{
			profileId: getProfileId.call(this, itemIndex),
			author: { [author]: this.getNodeParameter(author, itemIndex) as string },
		},
		itemIndex,
	);

	return toItems.call(this, posts, itemIndex);
}
