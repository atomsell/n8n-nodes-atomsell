import type { ILoadOptionsFunctions, INodeListSearchResult } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';

import { PRODUCT_CLASSIC, PRODUCT_PARAMETER, PROFILE_PARAMETER } from '../actions/linkedIn/common';
import { compact, invokeAction } from '../transport';

const PROVIDER_LINKEDIN = 'linkedin';
const STATE_CONNECTED = 'connected';
const STATE_DESCRIPTIONS: Record<string, string> = {
	connected: 'Connected',
	pending: 'Not connected yet: finish connecting it in the dashboard',
	disconnected: 'Disconnected: reconnect it in the dashboard',
};
const SEARCH_PARAMETERS_LIMIT = 100;

interface Profile {
	profileId: number;
	name: string | null;
	provider: string;
	providerName: string | null;
	state: string;
}

interface SearchParameter {
	id: string;
	name: string;
}

type ListSearch = (this: ILoadOptionsFunctions, filter?: string) => Promise<INodeListSearchResult>;

export async function searchLinkedInProfiles(
	this: ILoadOptionsFunctions,
	filter?: string,
): Promise<INodeListSearchResult> {
	const { items } = await invokeAction.call(this, 'list_profiles', {});
	const profiles = (items as unknown as Profile[]).filter(
		(profile) => profile.provider === PROVIDER_LINKEDIN,
	);

	if (!profiles.length) {
		throw new NodeOperationError(
			this.getNode(),
			"No LinkedIn profiles are connected yet. Connect one in your AtomSell dashboard, using the link under the 'Profile' field, then open this list again.",
		);
	}

	const needle = filter?.toLowerCase();

	return {
		results: profiles
			.map((profile) => {
				const name = profile.name ?? profile.providerName ?? String(profile.profileId);

				return {
					name: profile.state === STATE_CONNECTED ? name : `${name} (${profile.state})`,
					value: profile.profileId,
					description: STATE_DESCRIPTIONS[profile.state] ?? profile.state,
				};
			})
			.filter((result) => !needle || result.name.toLowerCase().includes(needle)),
	};
}

function searchParameters(type: string): ListSearch {
	return async function (this: ILoadOptionsFunctions, filter?: string) {
		const profileId = Number(
			this.getCurrentNodeParameter(PROFILE_PARAMETER, { extractValue: true }),
		);
		if (!profileId) {
			throw new NodeOperationError(this.getNode(), "Select a 'Profile' first", {
				description: 'The list is looked up on LinkedIn through the selected profile',
			});
		}
		const product =
			(this.getCurrentNodeParameter(PRODUCT_PARAMETER) as string | undefined) ?? PRODUCT_CLASSIC;

		const { items } = await invokeAction.call(
			this,
			'linkedin_list_search_parameters',
			compact({ profileId, product, type, keywords: filter, limit: SEARCH_PARAMETERS_LIMIT }),
		);

		return {
			results: (items as unknown as SearchParameter[]).map(({ id, name }) => ({ name, value: id })),
		};
	};
}

export const searchCompanies = searchParameters('company');
export const searchFunctions = searchParameters('function');
export const searchIndustries = searchParameters('industry');
export const searchLocations = searchParameters('location');
export const searchSchools = searchParameters('school');
export const searchServices = searchParameters('service');
export const searchTitles = searchParameters('title');
