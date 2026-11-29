import type { IExecuteFunctions, INodeExecutionData, INodeProperties } from 'n8n-workflow';

import { invokeAction } from '../../../transport';
import { toItems } from '../../common';
import { companyProperty, getProfileId } from '../common';
import { simplifyCompany, simplifyProperty } from '../simplify';

export const properties: INodeProperties[] = [companyProperty, simplifyProperty];

export async function execute(
	this: IExecuteFunctions,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	const company = await invokeAction.call(
		this,
		'linkedin_get_company',
		{
			profileId: getProfileId.call(this, itemIndex),
			ref: this.getNodeParameter('company', itemIndex) as string,
		},
		itemIndex,
	);

	const simplify = this.getNodeParameter('simplify', itemIndex, true) as boolean;

	return toItems.call(this, simplify ? simplifyCompany(company) : company, itemIndex);
}
