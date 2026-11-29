import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeProperties,
} from 'n8n-workflow';

import { compact, invokePagedAction } from '../../../transport';
import { pagingProperties, toItems } from '../../common';
import {
	HEADCOUNT_OPTIONS,
	PRODUCT_PARAMETER,
	PRODUCT_SALES_NAVIGATOR,
	getProfileId,
	idList,
	networkDistanceProperty,
	productProperty,
	readIdList,
} from '../common';

export const properties: INodeProperties[] = [
	productProperty,
	{
		displayName: 'Keywords',
		name: 'keywords',
		type: 'string',
		default: '',
		placeholder: 'e.g. automation',
		description: 'Text matched against company names and descriptions',
	},
	...pagingProperties,
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		options: [
			{
				...networkDistanceProperty,
				description: 'Only companies where the profile has connections at these degrees',
			},
			{
				displayName: 'Has Job Offers',
				name: 'hasJobOffers',
				type: 'boolean',
				default: true,
				description: 'Whether to return only companies with open job offers',
			},
			{
				displayName: 'Headcount',
				name: 'headcount',
				type: 'multiOptions',
				options: HEADCOUNT_OPTIONS,
				default: [],
				description: 'The company sizes to include',
			},
			idList('Industries', 'industry', 'searchIndustries'),
			idList('Locations', 'location', 'searchLocations'),
		],
	},
];

export async function execute(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	const product = this.getNodeParameter(PRODUCT_PARAMETER, itemIndex) as string;
	const filters = this.getNodeParameter('filters', itemIndex, {}) as IDataObject;

	const companies = await invokePagedAction.call(
		this,
		'linkedin_search_companies',
		compact({
			profileId: getProfileId.call(this, itemIndex),
			product,
			keywords: this.getNodeParameter('keywords', itemIndex, '') as string,
			networkDistance: filters['networkDistance'],
			hasJobOffers: filters['hasJobOffers'] || undefined,
			headcount: filters['headcount'],
			industry: readIdList(filters['industry']),
			location: readIdList(filters['location']),
		}),
		itemIndex,
		{ acceptsLimit: product === PRODUCT_SALES_NAVIGATOR },
	);

	return toItems.call(this, companies, itemIndex);
}
