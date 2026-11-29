import type { IDataObject, INodeProperties } from 'n8n-workflow';

const PERSON_FIELDS = [
	'id',
	'name',
	'firstName',
	'lastName',
	'publicId',
	'url',
	'headline',
	'location',
	'industry',
];

const COMPANY_FIELDS = [
	'id',
	'name',
	'publicId',
	'url',
	'industry',
	'location',
	'headcount',
	'website',
	'description',
	'followersCount',
];

export const simplifyProperty: INodeProperties = {
	displayName: 'Simplify',
	name: 'simplify',
	type: 'boolean',
	default: true,
	description: 'Whether to return a simplified version of the response instead of the raw data',
};

export function simplifyPerson(person: IDataObject, keep: string[] = []): IDataObject {
	const networkDistance = (person['relation'] as IDataObject | undefined)?.['networkDistance'];

	return {
		...pick(person, [...PERSON_FIELDS, ...keep]),
		...(networkDistance !== undefined ? { networkDistance } : {}),
	};
}

export function simplifyCompany(company: IDataObject): IDataObject {
	return pick(company, COMPANY_FIELDS);
}

function pick(source: IDataObject, fields: string[]): IDataObject {
	const output: IDataObject = {};

	for (const field of fields) {
		if (source[field] !== undefined) output[field] = source[field];
	}

	return output;
}
