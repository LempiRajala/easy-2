"use client";

import Link from "next/link";
import type {
  ButtonHTMLAttributes,
  ComponentProps,
  ReactElement,
} from "react";
import type { PropsWithClassname } from "@/types";
import { cn } from "@/utils";

export type ButtonVariant = "primary" | "secondary" | "danger";
export type ButtonSize = "sm" | "md";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/30 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-50 disabled:pointer-events-none disabled:opacity-50 dark:focus-visible:ring-zinc-100/30 dark:focus-visible:ring-offset-zinc-950";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-zinc-900 text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300",
  secondary:
    "border border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800",
  danger:
    "bg-red-600 text-white hover:bg-red-500 dark:bg-red-500 dark:text-white dark:hover:bg-red-400",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-4 text-sm",
};

type ButtonStyleProps = PropsWithClassname & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

type NativeButtonProps = ButtonStyleProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> & {
    href?: undefined;
  };

type LinkButtonProps = ButtonStyleProps &
  Omit<ComponentProps<typeof Link>, "className">;

export function Button(props: NativeButtonProps): ReactElement;
export function Button(props: LinkButtonProps): ReactElement;
export function Button(props: NativeButtonProps | LinkButtonProps) {
  const { variant = "primary", size = "md", className, ...rest } = props;
  const classes = cn(base, variants[variant], sizes[size], className);

  if ("href" in rest && rest.href !== undefined) {
    return (
      <Link
        {...(rest as Omit<LinkButtonProps, keyof ButtonStyleProps>)}
        className={classes}
      />
    );
  }

  return (
    <button
      {...(rest as Omit<NativeButtonProps, keyof ButtonStyleProps>)}
      className={classes}
    />
  );
}
