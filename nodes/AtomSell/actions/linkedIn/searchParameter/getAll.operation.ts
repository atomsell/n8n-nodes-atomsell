import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeProperties,
} from 'n8n-workflow';

import { compact, invokeAction } from '../../../transport';
import { toItems } from '../../common';
import { PRODUCT_PARAMETER, getProfileId, productProperty } from '../common';

export const properties: INodeProperties[] = [
	productProperty,
	{
		displayName: 'Type',
		name: 'type',
		type: 'options',
		options: [
			{ name: 'Company', value: 'company' },
			{ name: 'Function', value: 'function' },
			{ name: 'Industry', value: 'industry' },
			{ name: 'Location', value: 'location' },
			{ name: 'School', value: 'school' },
			{ name: 'Service', value: 'service' },
			{ name: 'Skill', value: 'skill' },
			{ name: 'Title', value: 'title' },
		],
		default: 'location',
		description: 'The kind of search filter to look up values for',
	},
	{
		displayName: 'Keywords',
		name: 'keywords',
		type: 'string',
		default: '',
		placeholder: 'e.g. Berlin',
		description: 'Text to match the names against. Leave empty to list the first entries.',
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: { minValue: 1, maxValue: 100 },
		default: 50,
		description: 'Max number of results to return',
	},
];

export async function execute(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	const { items } = await invokeAction.call(
		this,
		'linkedin_list_search_parameters',
		compact({
			profileId: getProfileId.call(this, itemIndex),
			product: this.getNodeParameter(PRODUCT_PARAMETER, itemIndex) as string,
			type: this.getNodeParameter('type', itemIndex) as string,
			keywords: this.getNodeParameter('keywords', itemIndex, '') as string,
			limit: this.getNodeParameter('limit', itemIndex, 50) as number,
		}),
		itemIndex,
	);

	return toItems.call(this, items as IDataObject[], itemIndex);
}
