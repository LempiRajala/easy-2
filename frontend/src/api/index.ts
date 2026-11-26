import type {
  Campaign,
  CreateCampaignRequest,
  GetCampaignsResponse,
  GetCampaignStreamsResponse,
  GetDomainsResponse,
  GetGroupsResponse,
  GetOffersResponse,
  GetTrafficSourcesResponse,
  GroupType,
  Offer,
  Stream,
  CreateStreamRequest,
  UpdateStreamRequest,
  UpdateCampaignRequest,
} from "./types";

const fetchApi = async (path: string, options?: Parameters<typeof fetch>[1]) => {
  const res = await fetch(
    process.env.NEXT_PUBLIC_KEITARO_API_URL + path,
    {
      ...options,
      headers: {
        ...options?.headers,
        'Api-Key': process.env.KEITARO_API_KEY!,
      }
    }
  );
  if(!res.ok) {
    console.error(await res.text());
    throw new Error(`${res.status}: ${res.statusText}`);
  }
  return res;
}

const fetchJson = async <T>(
  path: string,
  options?: Parameters<typeof fetch>[1],
): Promise<T> => {
  const res = await fetchApi(path, options);
  return await res.json() as T;
};

const jsonOptions = (method: string, body?: unknown): RequestInit => ({
  method,
  headers: {
    'Content-Type': 'application/json',
  },
  ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
});

/* -------------------------------------------------------------------------- */
/*                                  Campaigns                                 */
/* -------------------------------------------------------------------------- */

export const getCampaigns = async ({
  offset,
  limit,
}: {
  offset?: number;
  limit?: number;
} = {}): Promise<GetCampaignsResponse> => {
  const queryParams = new URLSearchParams();
  if(offset !== undefined) {
    queryParams.append('offset', offset.toString());
  }
  if(limit !== undefined) {
    queryParams.append('limit', limit.toString());
  }
  
  return fetchJson<GetCampaignsResponse>('/campaigns?' + queryParams.toString());
}

export const createCampaign = async (
  data: CreateCampaignRequest,
): Promise<Campaign> => {
  data.name = 'test_shulgin_' + data.name.trim();
  return fetchJson<Campaign>('/campaigns', jsonOptions('POST', data));
}

export const getCampaign = async (id: number): Promise<Campaign> => {
  return fetchJson<Campaign>(`/campaigns/${id}`);
}

export const updateCampaign = async (
  id: number,
  data: UpdateCampaignRequest,
): Promise<Campaign> => {
  return fetchJson<Campaign>(`/campaigns/${id}`, jsonOptions('PUT', data));
}

export const deleteCampaign = async (id: number): Promise<Campaign> => {
  return fetchJson<Campaign>(`/campaigns/${id}`, { method: 'DELETE' });
}

export const enableCampaign = async (id: number): Promise<Campaign> => {
  return fetchJson<Campaign>(`/campaigns/${id}/enable`, { method: 'POST' });
}

export const disableCampaign = async (id: number): Promise<Campaign> => {
  return fetchJson<Campaign>(`/campaigns/${id}/disable`, { method: 'POST' });
}

export const getCampaignStreams = async (
  id: number,
): Promise<GetCampaignStreamsResponse> => {
  return fetchJson<GetCampaignStreamsResponse>(`/campaigns/${id}/streams`);
}

/* -------------------------------------------------------------------------- */
/*                                   Streams                                  */
/* -------------------------------------------------------------------------- */

export const createStream = async (
  data: CreateStreamRequest,
): Promise<Stream> => {
  return fetchJson<Stream>('/streams', jsonOptions('POST', data));
}

export const getStream = async (id: number): Promise<Stream> => {
  return fetchJson<Stream>(`/streams/${id}`);
}

export const updateStream = async (
  id: number,
  data: UpdateStreamRequest,
): Promise<Stream> => {
  return fetchJson<Stream>(`/streams/${id}`, jsonOptions('PUT', data));
}

export const deleteStream = async (id: number): Promise<Stream> => {
  return fetchJson<Stream>(`/streams/${id}`, { method: 'DELETE' });
}

export const enableStream = async (id: number): Promise<Stream> => {
  return fetchJson<Stream>(`/streams/${id}/enable`, { method: 'POST' });
}

export const disableStream = async (id: number): Promise<Stream> => {
  return fetchJson<Stream>(`/streams/${id}/disable`, { method: 'POST' });
}

/* -------------------------------------------------------------------------- */
/*                                   Offers                                   */
/* -------------------------------------------------------------------------- */

export const getOffers = async (): Promise<GetOffersResponse> => {
  return fetchJson<GetOffersResponse>('/offers');
}

export const getOffer = async (id: number): Promise<Offer> => {
  return fetchJson<Offer>(`/offers/${id}`);
}

/* -------------------------------------------------------------------------- */
/*                                   Groups                                   */
/* -------------------------------------------------------------------------- */

export const getGroups = async (
  type: GroupType = 'campaigns',
): Promise<GetGroupsResponse> => {
  const queryParams = new URLSearchParams({ type });
  return fetchJson<GetGroupsResponse>('/groups?' + queryParams.toString());
}

/* -------------------------------------------------------------------------- */
/*                                  Domains                                   */
/* -------------------------------------------------------------------------- */

export const getDomains = async (): Promise<GetDomainsResponse> => {
  return fetchJson<GetDomainsResponse>('/domains');
}

/* -------------------------------------------------------------------------- */
/*                               Traffic sources                              */
/* -------------------------------------------------------------------------- */

export const getTrafficSources = async (): Promise<GetTrafficSourcesResponse> => {
  return fetchJson<GetTrafficSourcesResponse>('/traffic_sources');
}
