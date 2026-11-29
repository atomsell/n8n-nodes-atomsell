import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';

import { invokePagedAction } from '../../../transport';
import { pagingProperties, toItems } from '../../common';
import { getProfileId } from '../common';

export const properties: INodeProperties[] = [...pagingProperties];

export async function execute(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	const connections = await invokePagedAction.call(
		this,
		'linkedin_list_connections',
		{ profileId: getProfileId.call(this, itemIndex) },
		itemIndex,
	);

	return toItems.call(this, connections, itemIndex);
}
