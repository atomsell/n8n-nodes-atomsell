import type { IDataObject, INodeProperties } from 'n8n-workflow';

import { invokeAction } from '../../../transport';
import { type OperationExecute, toItems } from '../../common';
import { getProfileId } from '../common';

export const requestIdProperty: INodeProperties = {
	displayName: 'Connection Request ID',
	name: 'requestId',
	type: 'string',
	required: true,
	default: '',
	description: "The ID of the request, as returned by the 'Get Many' operation",
};

export function requestAction(action: string, result: IDataObject): OperationExecute {
	return async function (itemIndex) {
		await invokeAction.call(
			this,
			action,
			{
				profileId: getProfileId.call(this, itemIndex),
				id: this.getNodeParameter('requestId', itemIndex) as string,
			},
			itemIndex,
		);

		return toItems.call(this, result, itemIndex);
	};
}
