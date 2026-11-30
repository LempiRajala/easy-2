export type EntityState = "active" | "disabled" | "deleted";

export interface Timestamps {
  created_at?: string;
  updated_at?: string;
}

/* -------------------------------------------------------------------------- */
/*                                   Campaign                                 */
/* -------------------------------------------------------------------------- */

export type CampaignType = "position" | "weight";

export type CampaignCostType =
  | "CPM"
  | "CPC"
  | "CPUC"
  | "RevShare"
  | "CPA"
  | "CPS"
  | "CPUV"
  | "CPV";

export type CampaignBindVisitors = "s" | "sl" | "slo";

export type ConversionStatus = "lead" | "sale" | "rejected" | "rebill";

export interface S2SPostback {
  id?: number;
  campaign_id?: number;
  method?: "GET" | "POST";
  statuses?: ConversionStatus[];
  url?: string;
}

/**
 * Fields accepted by the campaign endpoints (POST /campaigns, PUT /campaigns/{id}).
 * Kept separate from the response type so request payloads never require server-only fields.
 */
export interface CampaignInput {
  alias?: string;
  type?: CampaignType;
  name?: string;
  cookies_ttl?: number;
  state?: EntityState;
  cost_type?: CampaignCostType;
  cost_value?: number;
  cost_currency?: string;
  cost_auto?: boolean;
  group_id?: number;
  bind_visitors?: CampaignBindVisitors;
  traffic_source_id?: number;
  parameters?: SourceParameters;
  token?: string;
  domain_id?: number;
  postbacks?: S2SPostback[];
  notes?: string;
}

export interface Campaign extends CampaignInput, Timestamps {
  id: number;
  name: string;
  alias: string;
  position: number;
  state: EntityState;
}

export type CreateCampaignRequest = CampaignInput & {
  name: string;
  /**
   * Optional targeting metadata used by the test API. Keitaro itself ignores
   * these fields, but the create form collects them as requested.
   */
  country?: string;
  offer_id?: number;
};

export type UpdateCampaignRequest = Partial<CampaignInput>;

export type GetCampaignsResponse = Campaign[];

/* -------------------------------------------------------------------------- */
/*                                   Stream                                   */
/* -------------------------------------------------------------------------- */

export type StreamType = "forced" | "regular" | "default";

export type StreamSchema = "landings" | "redirect" | "action";

export type OfferSelection = "before_click" | "after_click";

export type FilterMode = "accept" | "reject";

/** Filter as returned by GET /streams/{id} and GET /campaigns/{id}/streams. */
export interface Filter {
  id: number;
  stream_id: number;
  name: string;
  mode: FilterMode;
  payload: string[];
  oid: string;
}

/** Filter as accepted by POST /streams and PUT /streams/{id}. */
export interface StreamFilterPayload {
  /** Provide the ID to update an existing filter. */
  id?: number;
  name: string;
  mode: FilterMode;
  payload: string[];
}

export type TriggerCondition =
  | "not_respond"
  | "always"
  | "not_contains"
  | "av_detected";

export type TriggerTarget = "stream" | "landings" | "offers" | "selected_page";

export type TriggerAction = "disable" | "replace_url" | "grab_from_page";

/** Trigger as returned by GET /streams/{id} and GET /campaigns/{id}/streams. */
export interface Trigger {
  id?: number;
  oid?: number;
  stream_id?: number;
  /** The API response spells this field "taget" (typo); requests use "target". */
  taget?: TriggerTarget;
  condition?: TriggerCondition;
  selected_page?: string;
  pattern?: string;
  action?: TriggerAction;
  interval?: number;
  next_run_at?: number;
  alternative_urls?: string;
  grab_from_page?: string;
  av_settings?: string;
  reverse?: boolean;
  enabled?: boolean;
  scan_page?: boolean;
}

/** Trigger as accepted by POST /streams and PUT /streams/{id}. */
export interface StreamTriggerPayload {
  id?: number;
  stream_id?: number;
  condition: TriggerCondition;
  target: TriggerTarget;
  selected_page?: string;
  pattern?: string;
  action: TriggerAction;
  interval?: number;
  alternative_urls?: string;
  grab_from_page?: string;
  av_settings?: string;
  reverse?: boolean;
  scan_page?: boolean;
}

/** Landing attached to a stream (response). */
export interface LandingStream {
  id: number;
  stream_id: number;
  landing_id: number;
  state: string;
  share: number;
  created_at?: string;
  updated_at?: string;
}

/** Landing attached to a stream (request). */
export interface LandingStreamPayload {
  landing_id: number;
  share: number;
  state?: "active" | "disabled";
}

/** Offer attached to a stream (response). */
export interface OfferStream {
  id: number;
  stream_id: number;
  offer_id: number;
  state: string;
  share: number;
  created_at?: string;
  updated_at?: string;
}

/** Offer attached to a stream (request). Replaces the whole offers list on update. */
export interface OfferStreamPayload {
  offer_id: number;
  share: number; // integer
  state?: "active" | "disabled";
}

/**
 * Fields accepted by the stream endpoints (POST /streams, PUT /streams/{id}).
 * All fields are optional because PUT updates only the fields that are sent.
 */
export interface StreamInput {
  campaign_id?: number;
  type?: StreamType;
  name?: string;
  position?: number;
  weight?: number;
  action_options?: Record<string, unknown>;
  comments?: string;
  state?: EntityState;
  action_type?: string;
  action_payload?: string | Record<string, unknown>;
  schema?: StreamSchema;
  collect_clicks?: boolean;
  filter_or?: boolean;
  filters?: StreamFilterPayload[];
  triggers?: StreamTriggerPayload[];
  landings?: LandingStreamPayload[];
  offers?: OfferStreamPayload[];
  offer_selection?: OfferSelection;
}

export interface Stream extends Omit<StreamInput, "filters" | "triggers" | "landings" | "offers">, Timestamps {
  id: number;
  campaign_id: number;
  name: string;
  filters: Filter[];
  triggers: Trigger[];
  landings: LandingStream[];
  offers: OfferStream[];
}

export type CreateStreamRequest = StreamInput & {
  campaign_id: number;
  name: string;
};

export type UpdateStreamRequest = Partial<StreamInput>;

export type GetCampaignStreamsResponse = Stream[];

/* -------------------------------------------------------------------------- */
/*                                    Offer                                   */
/* -------------------------------------------------------------------------- */

export interface Offer extends Timestamps {
  id: number;
  name: string;
  group_id?: number;
  action_type?: string;
  action_payload?: string | Record<string, unknown>;
  action_options?: Record<string, unknown>;
  affiliate_network_id?: number;
  payout_value?: number;
  payout_currency?: string;
  payout_type?: string;
  state?: string;
  payout_auto?: boolean;
  payout_upsell?: boolean;
  country?: string[];
  notes?: string;
  affiliate_network?: string;
  archive?: string;
  local_path?: string;
  preview_path?: string;
  values?: Array<Record<string, unknown>>;
}

export type GetOffersResponse = Offer[];

/* -------------------------------------------------------------------------- */
/*                                    Group                                   */
/* -------------------------------------------------------------------------- */

export type GroupType = "campaigns" | "offers" | "landings" | "domains";

export interface Group {
  id: number;
  name: string;
  position: number;
  type: GroupType;
}

export type GetGroupsResponse = Group[];

/* -------------------------------------------------------------------------- */
/*                                   Domain                                   */
/* -------------------------------------------------------------------------- */

export interface Domain extends Timestamps {
  id: number;
  name: string;
  network_status?: string;
  default_campaign?: string;
  default_campaign_id?: number;
  state?: "active" | "deleted";
  catch_not_found?: boolean;
  campaigns_count?: number;
  ssl_redirect?: boolean;
  allow_indexing?: boolean;
  admin_dashboard?: boolean;
  cloudflare_proxy?: boolean;
  group_id?: number;
  group?: string;
  is_ssl?: boolean;
  dns_provider?: string;
  error_solution?: string;
  status?: string;
  notes?: string;
}

export type GetDomainsResponse = Domain[];

/* -------------------------------------------------------------------------- */
/*                               Traffic source                               */
/* -------------------------------------------------------------------------- */

export interface PlaceholderObject {
  name?: string;
  placeholder?: string;
  alias?: string;
}

export interface SourceParameters {
  keyword?: PlaceholderObject;
  cost?: PlaceholderObject;
  currency?: PlaceholderObject;
  external_id?: PlaceholderObject;
  creative_id?: PlaceholderObject;
  ad_campaign_id?: PlaceholderObject;
  source?: PlaceholderObject;
  sub_id_1?: PlaceholderObject;
  sub_id_2?: PlaceholderObject;
  sub_id_3?: PlaceholderObject;
  sub_id_4?: PlaceholderObject;
  sub_id_5?: PlaceholderObject;
  sub_id_6?: PlaceholderObject;
  sub_id_7?: PlaceholderObject;
  sub_id_8?: PlaceholderObject;
  sub_id_9?: PlaceholderObject;
  sub_id_10?: PlaceholderObject;
  sub_id_11?: PlaceholderObject;
  sub_id_12?: PlaceholderObject;
  sub_id_13?: PlaceholderObject;
  sub_id_14?: PlaceholderObject;
  sub_id_15?: PlaceholderObject;
}

export interface Source extends Timestamps {
  id: number;
  name: string;
  postback_url?: string;
  postback_statuses?: ConversionStatus[];
  template_name?: string;
  accept_parameters?: boolean;
  parameters?: SourceParameters;
  notes?: string;
  state?: string;
  traffic_loss?: number;
  update_in_campaigns?: string;
}

export type GetTrafficSourcesResponse = Source[];
