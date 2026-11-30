"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import {
  createCampaign,
  createStream,
  getDomains,
  getGroups,
  getOffers,
  getTrafficSources,
} from "@/api";
import { BackToCampaignsButton } from "@/components/back-to-campaigns";
import { Button } from "@/components/button";
import { FormField } from "@/components/form-field";
import { Header, HeaderText } from "@/components/header";
import { Main } from "@/components/main";
import {
  SearchSelect,
  type SearchSelectOption,
} from "@/components/search-select";
import { TextInput } from "@/components/text-input";
import { useReferenceList } from "@/hooks/use-reference-list";
import {
  DEFAULT_FLOW_NAME,
  GOOGLE_REDIRECT_STREAM_NAME,
} from "@/streams";

const campaignSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter a campaign name")
    .max(255, "Use 255 characters or fewer"),
  country: z
    .string()
    .trim()
    .min(1, "Enter a country code")
    .regex(/^[a-zA-Z]{2}$/, "Use a two-letter code like mx, au or ro"),
  offerId: z
    .number()
    .int()
    .positive()
    .nullable()
    .refine((value) => value !== null, "Select an offer"),
  domainId: z
    .number()
    .int()
    .positive()
    .nullable()
    .refine((value) => value !== null, "Select a domain"),
  groupId: z
    .number()
    .int()
    .positive()
    .nullable()
    .refine((value) => value !== null, "Select a campaign group"),
  trafficSourceId: z
    .number()
    .int()
    .positive()
    .nullable()
    .refine((value) => value !== null, "Select a traffic source"),
});

type FormInput = z.input<typeof campaignSchema>;
type FormValues = z.output<typeof campaignSchema>;

const loadCampaignGroups = () => getGroups("campaigns");

function toError(cause: unknown): Error {
  return cause instanceof Error ? cause : new Error(String(cause));
}

/**
 * Every campaign gets two streams: one editable flow and one fallback stream
 * that filters by the campaign country and sends the remaining traffic to
 * Google. The fallback stream is intentionally left without offers.
 */
async function createDefaultStreams(campaignId: number, country: string) {
  await createStream({
    campaign_id: campaignId,
    name: DEFAULT_FLOW_NAME,
  });

  await createStream({
    campaign_id: campaignId,
    name: GOOGLE_REDIRECT_STREAM_NAME,
    filters: [
      {
        name: "country",
        mode: "accept",
        payload: [country.toUpperCase()],
      },
    ],
  });
}

export default function CreateCampaignPage() {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<Error | null>(null);

  const offers = useReferenceList("offers", getOffers);
  const domains = useReferenceList("domains", getDomains);
  const groups = useReferenceList("groups:campaigns", loadCampaignGroups);
  const trafficSources = useReferenceList(
    "traffic_sources",
    getTrafficSources,
  );

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(campaignSchema),
    defaultValues: {
      name: "",
      country: "",
      offerId: null,
      domainId: null,
      groupId: null,
      trafficSourceId: null,
    },
  });

  const countryField = register("country");

  const offerOptions = useMemo<SearchSelectOption<number>[]>(
    () =>
      (offers.data ?? []).map((offer) => ({
        value: offer.id,
        label: `${offer.name} (#${offer.id})`,
      })),
    [offers.data],
  );

  const domainOptions = useMemo<SearchSelectOption<number>[]>(
    () =>
      (domains.data ?? []).map((domain) => ({
        value: domain.id,
        label: domain.name,
      })),
    [domains.data],
  );

  const groupOptions = useMemo<SearchSelectOption<number>[]>(
    () =>
      (groups.data ?? []).map((group) => ({
        value: group.id,
        label: group.name,
      })),
    [groups.data],
  );

  const trafficSourceOptions = useMemo<SearchSelectOption<number>[]>(
    () =>
      (trafficSources.data ?? []).map((source) => ({
        value: source.id,
        label: source.name,
      })),
    [trafficSources.data],
  );

  const referenceError =
    offers.error ?? domains.error ?? groups.error ?? trafficSources.error;

  const retryReferenceLists = () => {
    if (offers.error) offers.retry();
    if (domains.error) domains.retry();
    if (groups.error) groups.retry();
    if (trafficSources.error) trafficSources.retry();
  };

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);

    try {
      const campaign = await createCampaign({
        name: values.name,
        country: values.country.toLowerCase(),
        offer_id: values.offerId ?? undefined,
        domain_id: values.domainId ?? undefined,
        group_id: values.groupId ?? undefined,
        traffic_source_id: values.trafficSourceId ?? undefined,
      });

      try {
        await createDefaultStreams(campaign.id, values.country);
      } catch (cause) {
        // The campaign already exists, so still open it. The streams can be
        // fetched/created later without losing the campaign itself.
        console.error("Could not create default streams", cause);
      }

      router.push(`/campaigns/${campaign.id}`);
    } catch (cause) {
      setSubmitError(toError(cause));
    }
  });

  return (
    <Main>
      <BackToCampaignsButton className="mb-6" />

      <Header>
        <HeaderText
          title="New campaign"
          description="Fill in the details below to create a campaign."
        />
      </Header>

      <form
        noValidate
        onSubmit={onSubmit}
        className="mt-8 max-w-2xl"
        aria-busy={isSubmitting}
      >
        {submitError ? (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200"
          >
            <p className="font-medium">Couldn&apos;t create the campaign</p>
            <p className="mt-1 text-red-700 dark:text-red-300">
              {submitError.message}
            </p>
          </div>
        ) : null}

        {referenceError ? (
          <div
            role="alert"
            className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200"
          >
            <span>Some options couldn&apos;t be loaded.</span>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={retryReferenceLists}
            >
              Retry
            </Button>
          </div>
        ) : null}

        <div className="space-y-5 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <FormField
            label="Campaign name"
            htmlFor="name"
            required
            error={errors.name?.message}
          >
            <TextInput
              id="name"
              placeholder="e.g. Summer promo"
              autoComplete="off"
              invalid={!!errors.name}
              {...register("name")}
            />
          </FormField>

          <FormField
            label="Country code"
            htmlFor="country"
            required
            hint="Two-letter code, e.g. mx, au or ro."
            error={errors.country?.message}
          >
            <TextInput
              id="country"
              placeholder="mx"
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              inputMode="text"
              pattern="[A-Za-z]{2}"
              maxLength={2}
              invalid={!!errors.country}
              {...countryField}
              onChange={(event) => {
                event.target.value = event.target.value
                  .replace(/[^a-zA-Z]/g, "")
                  .slice(0, 2)
                  .toLowerCase();
                countryField.onChange(event);
              }}
            />
          </FormField>

          <Controller
            control={control}
            name="offerId"
            render={({ field, fieldState }) => (
              <FormField
                label="Offer"
                htmlFor="offerId"
                required
                hint="Search by offer name or ID."
                error={fieldState.error?.message}
              >
                <SearchSelect
                  inputId="offerId"
                  name={field.name}
                  options={offerOptions}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  isLoading={offers.isLoading}
                  isDisabled={isSubmitting}
                  invalid={!!fieldState.error}
                  placeholder="Search offers..."
                  noOptionsMessage={
                    offers.error ? "Couldn't load offers" : "No offers found"
                  }
                />
              </FormField>
            )}
          />

          <Controller
            control={control}
            name="domainId"
            render={({ field, fieldState }) => (
              <FormField
                label="Domain"
                htmlFor="domainId"
                required
                error={fieldState.error?.message}
              >
                <SearchSelect
                  inputId="domainId"
                  name={field.name}
                  options={domainOptions}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  isLoading={domains.isLoading}
                  isDisabled={isSubmitting}
                  invalid={!!fieldState.error}
                  placeholder="Search domains..."
                  noOptionsMessage={
                    domains.error ? "Couldn't load domains" : "No domains found"
                  }
                />
              </FormField>
            )}
          />

          <Controller
            control={control}
            name="groupId"
            render={({ field, fieldState }) => (
              <FormField
                label="Campaign group"
                htmlFor="groupId"
                required
                error={fieldState.error?.message}
              >
                <SearchSelect
                  inputId="groupId"
                  name={field.name}
                  options={groupOptions}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  isLoading={groups.isLoading}
                  isDisabled={isSubmitting}
                  invalid={!!fieldState.error}
                  placeholder="Search groups..."
                  noOptionsMessage={
                    groups.error ? "Couldn't load groups" : "No groups found"
                  }
                />
              </FormField>
            )}
          />

          <Controller
            control={control}
            name="trafficSourceId"
            render={({ field, fieldState }) => (
              <FormField
                label="Traffic source"
                htmlFor="trafficSourceId"
                required
                error={fieldState.error?.message}
              >
                <SearchSelect
                  inputId="trafficSourceId"
                  name={field.name}
                  options={trafficSourceOptions}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  isLoading={trafficSources.isLoading}
                  isDisabled={isSubmitting}
                  invalid={!!fieldState.error}
                  placeholder="Search traffic sources..."
                  noOptionsMessage={
                    trafficSources.error
                      ? "Couldn't load traffic sources"
                      : "No traffic sources found"
                  }
                />
              </FormField>
            )}
          />
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating..." : "Create campaign"}
          </Button>
          <Button href="/campaigns" variant="secondary">
            Cancel
          </Button>
        </div>
      </form>
    </Main>
  );
}
