import type { Campaign } from "./types";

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

export const getCampaigns = async ({
  offset,
  limit,
}: {
  offset?: number;
  limit?: number;
} = {}): Promise<Campaign[]> => {
  const queryParams = new URLSearchParams();
  if(offset !== undefined) {
    queryParams.append('offset', offset.toString());
  }
  if(limit !== undefined) {
    queryParams.append('limit', limit.toString());
  }
  
  const res = await fetchApi('/campaigns?' + queryParams.toString());
  return await res.json();
}