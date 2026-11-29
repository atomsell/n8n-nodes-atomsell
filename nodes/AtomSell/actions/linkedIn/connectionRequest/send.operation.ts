import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';

import { compact, invokeAction } from '../../../transport';
import { toItems } from '../../common';
import { getProfileId, personProperty } from '../common';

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
				displayName: 'Note',
				name: 'note',
				type: 'string',
				typeOptions: { rows: 3 },
				default: '',
				description:
					'A note to send with the request, at most 300 characters. Leave empty to send no note.',
			},
		],
	},
];

export async function execute(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	await invokeAction.call(
		this,
		'linkedin_send_connection_request',
		compact({
			profileId: getProfileId.call(this, itemIndex),
			ref: this.getNodeParameter('person', itemIndex) as string,
			message: this.getNodeParameter('additionalFields.note', itemIndex, '') as string,
		}),
		itemIndex,
	);

	return toItems.call(this, { success: true }, itemIndex);
}
