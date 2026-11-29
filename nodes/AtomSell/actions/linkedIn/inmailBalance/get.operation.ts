import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';

import { invokeAction } from '../../../transport';
import { toItems } from '../../common';
import { getProfileId } from '../common';

export const properties: INodeProperties[] = [];

export async function execute(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	const balance = await invokeAction.call(
		this,
		'linkedin_get_inmail_balance',
		{ profileId: getProfileId.call(this, itemIndex) },
		itemIndex,
	);

	return toItems.call(this, balance, itemIndex);
}
