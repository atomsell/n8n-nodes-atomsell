import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeProperties,
} from 'n8n-workflow';

import { compact, invokePagedAction } from '../../../transport';
import { pagingProperties, toItems } from '../../common';
import { getProfileId } from '../common';

function refListProperty(displayName: string, name: string, description: string): INodeProperties {
	return {
		displayName,
		name,
		type: 'string',
		typeOptions: { multipleValues: true },
		default: [],
		description,
	};
}

function flagProperty(displayName: string, name: string, description: string): INodeProperties {
	return { displayName, name, type: 'boolean', default: true, description };
}

export const properties: INodeProperties[] = [
	{
		displayName: 'Keywords',
		name: 'keywords',
		type: 'string',
		default: '',
		placeholder: 'e.g. automation',
		description: 'Text the posts must contain',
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
				displayName: 'Content Type',
				name: 'contentType',
				type: 'string',
				default: '',
				placeholder: 'e.g. videos',
				description: 'Only posts of this content type, as LinkedIn names them',
			},
			{
				displayName: 'Date Posted',
				name: 'datePosted',
				type: 'options',
				options: [
					{ name: 'Past Day', value: 'past_day' },
					{ name: 'Past Week', value: 'past_week' },
					{ name: 'Past Month', value: 'past_month' },
				],
				default: 'past_week',
			},
			refListProperty(
				'Mentioning Companies',
				'mentioningCompany',
				'Only posts that mention these companies, each as a LinkedIn page URL, public name or ID',
			),
			refListProperty(
				'Mentioning People',
				'mentioningPerson',
				'Only posts that mention these people, each as a LinkedIn profile URL, public ID or ID',
			),
			refListProperty(
				'Posted By Companies',
				'postedByCompany',
				'Only posts by these companies, each as a LinkedIn page URL, public name or ID',
			),
			flagProperty(
				'Posted By First Connections',
				'postedByFirstConnections',
				"Whether to return only posts by the profile's first-degree connections",
			),
			flagProperty(
				'Posted By Me',
				'postedBySelf',
				'Whether to return only posts by the connected profile itself',
			),
			refListProperty(
				'Posted By People',
				'postedByPerson',
				'Only posts by these people, each as a LinkedIn profile URL, public ID or ID',
			),
			flagProperty(
				'Posted By People I Follow',
				'postedByPeopleYouFollow',
				'Whether to return only posts by people the profile follows',
			),
			{
				displayName: 'Sort By',
				name: 'sortBy',
				type: 'options',
				options: [
					{ name: 'Date', value: 'date' },
					{ name: 'Relevance', value: 'relevance' },
				],
				default: 'relevance',
			},
		],
	},
];

export async function execute(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	const filters = this.getNodeParameter('filters', itemIndex, {}) as IDataObject;

	const posts = await invokePagedAction.call(
		this,
		'linkedin_search_posts',
		compact({
			profileId: getProfileId.call(this, itemIndex),
			keywords: this.getNodeParameter('keywords', itemIndex, '') as string,
			sortBy: filters['sortBy'],
			datePosted: filters['datePosted'],
			contentType: filters['contentType'],
			postedBy: {
				person: refs(filters['postedByPerson']),
				company: refs(filters['postedByCompany']),
				self: filters['postedBySelf'] || undefined,
				firstConnections: filters['postedByFirstConnections'] || undefined,
				peopleYouFollow: filters['postedByPeopleYouFollow'] || undefined,
			},
			mentioning: {
				person: refs(filters['mentioningPerson']),
				company: refs(filters['mentioningCompany']),
			},
		}),
		itemIndex,
		{ acceptsLimit: false },
	);

	return toItems.call(this, posts, itemIndex);
}

function refs(value: unknown): string[] {
	return Array.isArray(value) ? value.filter(Boolean).map(String) : [];
}
