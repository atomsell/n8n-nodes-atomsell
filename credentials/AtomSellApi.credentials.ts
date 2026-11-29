import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	Icon,
	INodeProperties,
} from 'n8n-workflow';

export class AtomSellApi implements ICredentialType {
	name = 'atomSellApi';

	displayName = 'AtomSell API';

	icon: Icon = {
		light: 'file:../nodes/AtomSell/atomsell.svg',
		dark: 'file:../nodes/AtomSell/atomsell.dark.svg',
	};

	documentationUrl =
		'https://docs.atomsell.ai/?utm_source=n8n&utm_medium=node&utm_content=credential_docs';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			description:
				'Create a key on the <a href="https://app.atomsell.ai/api-keys?utm_source=n8n&utm_medium=node&utm_content=credential" target="_blank">API keys page</a> of your AtomSell dashboard',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			required: true,
			default: 'https://app.atomsell.ai',
			description:
				'The address of your AtomSell instance. Keep the default unless you were given another one.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl.replace(/\\/+$/, "")}}',
			url: '/v1/actions',
		},
	};
}
