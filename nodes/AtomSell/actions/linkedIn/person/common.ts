import type { INodeProperties } from 'n8n-workflow';

import { invokePagedAction } from '../../../transport';
import { type OperationExecute, pagingProperties, toItems } from '../../common';
import { getProfileId, personProperty } from '../common';

export const activityProperties: INodeProperties[] = [personProperty, ...pagingProperties];

export function activityList(action: string): OperationExecute {
	return async function (itemIndex) {
		const items = await invokePagedAction.call(
			this,
			action,
			{
				profileId: getProfileId.call(this, itemIndex),
				ref: this.getNodeParameter('person', itemIndex) as string,
			},
			itemIndex,
		);

		return toItems.call(this, items, itemIndex);
	};
}
