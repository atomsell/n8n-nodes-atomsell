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
	PRODUCT_CLASSIC,
	PRODUCT_PARAMETER,
	PRODUCT_SALES_NAVIGATOR,
	getProfileId,
	idList,
	includeExcludeIdList,
	networkDistanceProperty,
	productProperty,
	readIdList,
	readIncludeExcludeIdList,
} from '../common';
import { simplifyPerson, simplifyProperty } from '../simplify';

const SEARCH_BY_FILTERS = 'filters';
const SEARCH_BY_URL = 'url';

const SENIORITY_OPTIONS = [
	{ name: 'CXO', value: 'cxo' },
	{ name: 'Director', value: 'director' },
	{ name: 'Entry Level', value: 'entry_level' },
	{ name: 'Entry Level Manager', value: 'entry_level_manager' },
	{ name: 'Experienced Manager', value: 'experienced_manager' },
	{ name: 'In Training', value: 'in_training' },
	{ name: 'Owner / Partner', value: 'owner/partner' },
	{ name: 'Senior', value: 'senior' },
	{ name: 'Strategic', value: 'strategic' },
	{ name: 'Vice President', value: 'vice_president' },
];

function keywordProperty(displayName: string, name: string, description: string): INodeProperties {
	return { displayName, name, type: 'string', default: '', description };
}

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

export const properties: INodeProperties[] = [
	{
		displayName: 'Search By',
		name: 'searchBy',
		type: 'options',
		options: [
			{
				name: 'Filters',
				value: SEARCH_BY_FILTERS,
				description: 'Build the search from keywords and filters',
			},
			{
				name: 'Search URL',
				value: SEARCH_BY_URL,
				description: 'Run a people search copied from LinkedIn or Sales Navigator as is',
			},
		],
		default: SEARCH_BY_FILTERS,
	},
	{
		displayName: 'Search URL',
		name: 'url',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. https://www.linkedin.com/search/results/people/?keywords=automation',
		description: 'The URL of a LinkedIn or Sales Navigator people search',
		displayOptions: { show: { searchBy: [SEARCH_BY_URL] } },
	},
	{
		...productProperty,
		displayOptions: { show: { searchBy: [SEARCH_BY_FILTERS] } },
	},
	{
		displayName: 'Keywords',
		name: 'keywords',
		type: 'string',
		default: '',
		placeholder: 'e.g. automation',
		description: 'Text matched against profiles',
		displayOptions: { show: { searchBy: [SEARCH_BY_FILTERS] } },
	},
	...pagingProperties,
	simplifyProperty,
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: {
			show: { searchBy: [SEARCH_BY_FILTERS], [PRODUCT_PARAMETER]: [PRODUCT_CLASSIC] },
		},
		options: [
			keywordProperty('Company Keywords', 'companyKeywords', 'Text matched against company names'),
			{
				...networkDistanceProperty,
				description: 'The connection degrees to include',
			},
			refListProperty(
				'Connections Of',
				'connectionsOf',
				'IDs of people whose connections to search, as a search returned them',
			),
			idList('Current Companies', 'currentCompany', 'searchCompanies'),
			keywordProperty('First Name', 'firstName', 'Text matched against first names'),
			refListProperty(
				'Followers Of',
				'followersOf',
				'IDs of people whose followers to search, as a search returned them',
			),
			idList('Industries', 'industry', 'searchIndustries'),
			keywordProperty('Last Name', 'lastName', 'Text matched against last names'),
			idList('Locations', 'location', 'searchLocations'),
			idList('Past Companies', 'pastCompany', 'searchCompanies'),
			{
				displayName: 'Profile Languages',
				name: 'profileLanguage',
				type: 'string',
				typeOptions: { multipleValues: true },
				default: [],
				placeholder: 'e.g. en',
				description: 'Profile languages as two-letter codes',
			},
			keywordProperty('School Keywords', 'schoolKeywords', 'Text matched against school names'),
			idList('Schools', 'school', 'searchSchools'),
			idList('Services', 'service', 'searchServices'),
			keywordProperty('Title Keywords', 'titleKeywords', 'Text matched against job titles'),
		],
	},
	{
		displayName: 'Filters',
		name: 'salesNavigatorFilters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: {
			show: { searchBy: [SEARCH_BY_FILTERS], [PRODUCT_PARAMETER]: [PRODUCT_SALES_NAVIGATOR] },
		},
		options: [
			{
				displayName: 'Company Headcount',
				name: 'companyHeadcount',
				type: 'multiOptions',
				options: HEADCOUNT_OPTIONS,
				default: [],
				description: 'The company sizes to include',
			},
			{
				...networkDistanceProperty,
				description: 'The connection degrees to include',
			},
			includeExcludeIdList('Current Companies', 'currentCompany', 'searchCompanies'),
			{
				displayName: 'Excluded Seniority Levels',
				name: 'seniorityExclude',
				type: 'multiOptions',
				options: SENIORITY_OPTIONS,
				default: [],
				description: 'The seniority levels to leave out',
			},
			includeExcludeIdList('Functions', 'function', 'searchFunctions'),
			includeExcludeIdList('Industries', 'industry', 'searchIndustries'),
			includeExcludeIdList('Locations', 'location', 'searchLocations'),
			includeExcludeIdList('Past Companies', 'pastCompany', 'searchCompanies'),
			includeExcludeIdList('Schools', 'school', 'searchSchools'),
			{
				displayName: 'Seniority Levels',
				name: 'seniorityInclude',
				type: 'multiOptions',
				options: SENIORITY_OPTIONS,
				default: [],
				description: 'The seniority levels to include',
			},
			includeExcludeIdList('Titles', 'title', 'searchTitles'),
		],
	},
];

export async function execute(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	const profileId = getProfileId.call(this, itemIndex);
	const byUrl = this.getNodeParameter('searchBy', itemIndex) === SEARCH_BY_URL;
	const product = byUrl
		? undefined
		: (this.getNodeParameter(PRODUCT_PARAMETER, itemIndex) as string);

	let input: IDataObject;
	if (byUrl) {
		input = { profileId, url: this.getNodeParameter('url', itemIndex) as string };
	} else if (product === PRODUCT_SALES_NAVIGATOR) {
		input = {
			profileId,
			product,
			keywords: this.getNodeParameter('keywords', itemIndex, '') as string,
			salesNavigatorFilters: readSalesNavigatorFilters(
				this.getNodeParameter('salesNavigatorFilters', itemIndex, {}) as IDataObject,
			),
		};
	} else {
		input = {
			profileId,
			product,
			keywords: this.getNodeParameter('keywords', itemIndex, '') as string,
			filters: readClassicFilters(this.getNodeParameter('filters', itemIndex, {}) as IDataObject),
		};
	}

	const people = await invokePagedAction.call(
		this,
		'linkedin_search_people',
		compact(input),
		itemIndex,
		{ acceptsLimit: product === PRODUCT_SALES_NAVIGATOR },
	);

	const simplify = this.getNodeParameter('simplify', itemIndex, true) as boolean;

	return toItems.call(
		this,
		simplify ? people.map((person) => simplifyPerson(person)) : people,
		itemIndex,
	);
}

function readClassicFilters(filters: IDataObject): IDataObject {
	return {
		networkDistance: filters['networkDistance'],
		location: readIdList(filters['location']),
		currentCompany: readIdList(filters['currentCompany']),
		pastCompany: readIdList(filters['pastCompany']),
		school: readIdList(filters['school']),
		industry: readIdList(filters['industry']),
		service: readIdList(filters['service']),
		profileLanguage: filters['profileLanguage'],
		connectionsOf: filters['connectionsOf'],
		followersOf: filters['followersOf'],
		advancedKeywords: {
			firstName: filters['firstName'],
			lastName: filters['lastName'],
			title: filters['titleKeywords'],
			company: filters['companyKeywords'],
			school: filters['schoolKeywords'],
		},
	};
}

function readSalesNavigatorFilters(filters: IDataObject): IDataObject {
	return {
		networkDistance: filters['networkDistance'],
		location: readIncludeExcludeIdList(filters['location']),
		currentCompany: readIncludeExcludeIdList(filters['currentCompany']),
		pastCompany: readIncludeExcludeIdList(filters['pastCompany']),
		industry: readIncludeExcludeIdList(filters['industry']),
		school: readIncludeExcludeIdList(filters['school']),
		function: readIncludeExcludeIdList(filters['function']),
		title: readIncludeExcludeIdList(filters['title']),
		seniority: {
			include: filters['seniorityInclude'],
			exclude: filters['seniorityExclude'],
		},
		companyHeadcount: { include: filters['companyHeadcount'] },
	};
}
