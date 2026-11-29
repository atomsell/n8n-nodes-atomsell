import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';

import { compact, invokeAction } from '../../../transport';
import { toItems } from '../../common';
import { getProfileId, personProperty } from '../common';
import { simplifyPerson, simplifyProperty } from '../simplify';

const SECTION_ALL = 'all';
const SECTION_RECOMMENDATIONS = 'recommendations';
const SECTION_FIELDS = [
	'experience',
	'education',
	'skills',
	'languages',
	'certifications',
	'projects',
	'volunteering',
	'recommendationsReceived',
	'recommendationsGiven',
];

export const properties: INodeProperties[] = [
	personProperty,
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		options: [
			{
				displayName: 'Sections',
				name: 'sections',
				type: 'multiOptions',
				options: [
					{ name: 'All', value: SECTION_ALL },
					{ name: 'Certifications', value: 'certifications' },
					{ name: 'Education', value: 'education' },
					{ name: 'Experience', value: 'experience' },
					{ name: 'Languages', value: 'languages' },
					{ name: 'Projects', value: 'projects' },
					{ name: 'Recommendations', value: SECTION_RECOMMENDATIONS },
					{ name: 'Skills', value: 'skills' },
					{ name: 'Volunteering', value: 'volunteering' },
				],
				default: [],
				description: 'The profile sections to add to the basic profile details',
			},
		],
	},
	simplifyProperty,
];

export async function execute(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	const sections = this.getNodeParameter('additionalFields.sections', itemIndex, []) as string[];

	const person = await invokeAction.call(
		this,
		'linkedin_get_person',
		compact({
			profileId: getProfileId.call(this, itemIndex),
			ref: this.getNodeParameter('person', itemIndex) as string,
			sections,
		}),
		itemIndex,
	);

	const simplify = this.getNodeParameter('simplify', itemIndex, true) as boolean;

	return toItems.call(
		this,
		simplify ? simplifyPerson(person, sections.length ? SECTION_FIELDS : []) : person,
		itemIndex,
	);
}
