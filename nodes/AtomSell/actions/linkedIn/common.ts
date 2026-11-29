import type { IDataObject, IExecuteFunctions, INodeProperties } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';

export const PROFILE_PARAMETER = 'profile';
export const PRODUCT_PARAMETER = 'product';

export const PRODUCT_CLASSIC = 'classic';
export const PRODUCT_SALES_NAVIGATOR = 'sales_navigator';

const ID_LIST_ENTRY = 'values';

export function getProfileId(this: IExecuteFunctions, itemIndex: number): number {
	const profileId = Number(
		this.getNodeParameter(PROFILE_PARAMETER, itemIndex, '', { extractValue: true }),
	);
	if (!Number.isInteger(profileId) || profileId <= 0) {
		throw new NodeOperationError(this.getNode(), "Select a 'Profile'", {
			description: 'Choose a profile from the list, or enter the numeric ID of a connected profile',
			itemIndex,
		});
	}

	return profileId;
}

export function idList(
	displayName: string,
	name: string,
	searchListMethod: string,
): INodeProperties {
	return {
		displayName,
		name,
		type: 'fixedCollection',
		typeOptions: { multipleValues: true },
		placeholder: 'Add Value',
		default: {},
		options: [
			{
				displayName: 'Value',
				name: ID_LIST_ENTRY,
				values: [idLocator(searchListMethod)],
			},
		],
	};
}

export function includeExcludeIdList(
	displayName: string,
	name: string,
	searchListMethod: string,
): INodeProperties {
	return {
		displayName,
		name,
		type: 'fixedCollection',
		typeOptions: { multipleValues: true },
		placeholder: 'Add Value',
		default: {},
		options: [
			{
				displayName: 'Include',
				name: 'include',
				values: [idLocator(searchListMethod)],
			},
			{
				displayName: 'Exclude',
				name: 'exclude',
				values: [idLocator(searchListMethod)],
			},
		],
	};
}

export function readIdList(value: unknown): string[] | undefined {
	return readIds((value as IDataObject | undefined)?.[ID_LIST_ENTRY]);
}

export function readIncludeExcludeIdList(value: unknown): IDataObject | undefined {
	const { include, exclude } = (value ?? {}) as IDataObject;
	const filter = { include: readIds(include), exclude: readIds(exclude) };

	return filter.include || filter.exclude ? filter : undefined;
}

export const personProperty: INodeProperties = {
	displayName: 'Person',
	name: 'person',
	type: 'string',
	required: true,
	default: '',
	placeholder: 'e.g. https://www.linkedin.com/in/nathan-smith',
	description:
		"The person's LinkedIn profile URL, public ID (the last part of the profile URL) or the ID that a search returned. Use 'self' for the connected profile's own person.",
};

export const companyProperty: INodeProperties = {
	displayName: 'Company',
	name: 'company',
	type: 'string',
	required: true,
	default: '',
	placeholder: 'e.g. https://www.linkedin.com/company/n8n',
	description:
		"The company's LinkedIn page URL, public name (the last part of the page URL) or the ID that a company search returned",
};

export const postIdProperty: INodeProperties = {
	displayName: 'Post ID',
	name: 'postId',
	type: 'string',
	required: true,
	default: '',
	description: 'The ID of the post, as returned by a post listing, search or creation',
};

export const chatIdProperty: INodeProperties = {
	displayName: 'Chat ID',
	name: 'chatId',
	type: 'string',
	required: true,
	default: '',
	description:
		"The ID of the chat, as returned by the 'Get Many' chats or 'Send' message operation",
};

export const productProperty: INodeProperties = {
	displayName: 'Product',
	name: PRODUCT_PARAMETER,
	type: 'options',
	options: [
		{ name: 'Classic', value: PRODUCT_CLASSIC },
		{ name: 'Sales Navigator', value: PRODUCT_SALES_NAVIGATOR },
	],
	default: PRODUCT_CLASSIC,
	description:
		'The LinkedIn search product to use. Filter values of one product are not valid in the other.',
};

export const networkDistanceProperty: INodeProperties = {
	displayName: 'Connection Degree',
	name: 'networkDistance',
	type: 'multiOptions',
	options: [
		{ name: '1st', value: 1 },
		{ name: '2nd', value: 2 },
		{ name: '3rd+', value: 3 },
	],
	default: [],
};

export const HEADCOUNT_OPTIONS = [
	{ name: '1-10', value: '1-10' },
	{ name: '11-50', value: '11-50' },
	{ name: '51-200', value: '51-200' },
	{ name: '201-500', value: '201-500' },
	{ name: '501-1000', value: '501-1000' },
	{ name: '1001-5000', value: '1001-5000' },
	{ name: '5001-10000', value: '5001-10000' },
	{ name: '10001+', value: '10001+' },
];

function idLocator(searchListMethod: string): INodeProperties {
	return {
		displayName: 'Value',
		name: 'value',
		type: 'resourceLocator',
		default: { mode: 'list', value: '' },
		modes: [
			{
				displayName: 'From List',
				name: 'list',
				type: 'list',
				typeOptions: { searchListMethod, searchable: true },
			},
			{
				displayName: 'ID',
				name: 'id',
				type: 'string',
			},
		],
	};
}

function readIds(entries: unknown): string[] | undefined {
	if (!Array.isArray(entries)) return undefined;

	const ids = entries
		.map((entry: IDataObject) => {
			const locator = entry['value'];
			return locator && typeof locator === 'object' ? (locator as IDataObject)['value'] : locator;
		})
		.filter((id) => id !== undefined && id !== null && id !== '')
		.map(String);

	return ids.length ? ids : undefined;
}
