import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';

import { invokeAction } from '../../../transport';
import { getProfileId } from '../common';

interface Attachment {
	contentType: string;
	fileName?: string;
	data: string;
}

export const properties: INodeProperties[] = [
	{
		displayName: 'Message ID',
		name: 'messageId',
		type: 'string',
		required: true,
		default: '',
		description: "The ID of the message, as returned by the 'Get Many' operation",
	},
	{
		displayName: 'Attachment ID',
		name: 'attachmentId',
		type: 'string',
		required: true,
		default: '',
		description: "The ID of the attachment, from the message's attachments",
	},
	{
		displayName: 'Put Output File in Field',
		name: 'binaryPropertyName',
		type: 'string',
		required: true,
		default: 'data',
		hint: 'The name of the output field to put the file in',
	},
];

export async function execute(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	const binaryPropertyName = this.getNodeParameter('binaryPropertyName', itemIndex) as string;

	const { data, contentType, fileName } = (await invokeAction.call(
		this,
		'linkedin_get_attachment',
		{
			profileId: getProfileId.call(this, itemIndex),
			messageId: this.getNodeParameter('messageId', itemIndex) as string,
			attachmentId: this.getNodeParameter('attachmentId', itemIndex) as string,
		},
		itemIndex,
	)) as unknown as Attachment;

	return [
		{
			json: { contentType, ...(fileName ? { fileName } : {}) },
			binary: {
				[binaryPropertyName]: await this.helpers.prepareBinaryData(
					Buffer.from(data, 'base64'),
					fileName,
					contentType,
				),
			},
			pairedItem: { item: itemIndex },
		},
	];
}
