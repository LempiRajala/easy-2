import { Button } from "@/components/button";
import { cn } from "@/utils";

function ArrowLeftIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      <path d="M15.5 10h-11" />
      <path d="m9 4.5-5.5 5.5L9 15.5" />
    </svg>
  );
}

export function BackToCampaignsButton({ className }: { className?: string }) {
  return (
    <Button
      href="/campaigns"
      variant="secondary"
      size="sm"
      className={cn("w-fit", className)}
    >
      <ArrowLeftIcon />
      Back to campaigns
    </Button>
  );
}
