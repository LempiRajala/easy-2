import type { Campaign } from "@/api/types";
import type { PropsWithClassname } from "@/types";
import { cn, formatDateTime } from "@/utils";
import { CampaignStateBadge } from "./campaign-state-badge";

type CampaignDescriptionProps = PropsWithClassname & {
  campaign: Campaign;
  variant?: "compact" | "full";
};

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function CompactDescription({
  campaign,
  className,
}: CampaignDescriptionProps) {
  return (
    <dl
      className={cn(
        "flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400",
        className,
      )}
    >
      <div>
        <dt className="sr-only">Campaign ID</dt>
        <dd>#{campaign.id}</dd>
      </div>
      {campaign.alias ? (
        <div className="min-w-0">
          <dt className="sr-only">Alias</dt>
          <dd className="truncate">{campaign.alias}</dd>
        </div>
      ) : null}
      <div>
        <dt className="sr-only">Type</dt>
        <dd>{campaign.type ? capitalize(campaign.type) : "Unknown type"}</dd>
      </div>
      <div>
        <dt className="sr-only">Group</dt>
        <dd>
          {campaign.group_id ? `Group #${campaign.group_id}` : "No group"}
        </dd>
      </div>
      <div>
        <dt className="sr-only">Traffic source</dt>
        <dd>
          {campaign.traffic_source_id
            ? `Source #${campaign.traffic_source_id}`
            : "No source"}
        </dd>
      </div>
      <div>
        <dt className="sr-only">Domain</dt>
        <dd>
          {campaign.domain_id ? `Domain #${campaign.domain_id}` : "No domain"}
        </dd>
      </div>
    </dl>
  );
}

function FullDescription({ campaign, className }: CampaignDescriptionProps) {
  const fields = [
    { label: "ID", value: `#${campaign.id}` },
    { label: "Alias", value: campaign.alias || "—" },
    {
      label: "Type",
      value: campaign.type ? capitalize(campaign.type) : "—",
    },
    {
      label: "Group",
      value: campaign.group_id ? `#${campaign.group_id}` : "—",
    },
    {
      label: "Traffic source",
      value: campaign.traffic_source_id
        ? `#${campaign.traffic_source_id}`
        : "—",
    },
    {
      label: "Domain",
      value: campaign.domain_id ? `#${campaign.domain_id}` : "—",
    },
    { label: "Position", value: String(campaign.position) },
    { label: "Created", value: formatDateTime(campaign.created_at) },
    { label: "Updated", value: formatDateTime(campaign.updated_at) },
  ];

  return (
    <div className={cn("space-y-6", className)}>
      <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
            State
          </dt>
          <dd className="mt-1">
            <CampaignStateBadge state={campaign.state} />
          </dd>
        </div>
        {fields.map((field) => (
          <div key={field.label}>
            <dt className="text-xs font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
              {field.label}
            </dt>
            <dd className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">
              {field.value}
            </dd>
          </div>
        ))}
      </dl>

      {campaign.notes ? (
        <div>
          <h3 className="text-xs font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
            Notes
          </h3>
          <p className="mt-1 whitespace-pre-wrap text-sm text-zinc-700 dark:text-zinc-300">
            {campaign.notes}
          </p>
        </div>
      ) : null}
    </div>
  );
}

export function CampaignDescription({
  variant = "full",
  ...props
}: CampaignDescriptionProps) {
  if (variant === "compact") {
    return <CompactDescription {...props} />;
  }

  return <FullDescription {...props} />;
}
