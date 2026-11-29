import type { INodeProperties } from 'n8n-workflow';

import { requestAction, requestIdProperty } from './common';

export const properties: INodeProperties[] = [requestIdProperty];

export const execute = requestAction('linkedin_decline_connection_request', { success: true });
