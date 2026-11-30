import type { PropsWithChildren, ReactNode } from "react";
import type { PropsWithClassname } from "@/types";
import { cn } from "@/utils";

type FormFieldProps = PropsWithChildren &
  PropsWithClassname & {
    label: string;
    htmlFor?: string;
    hint?: ReactNode;
    error?: string;
    required?: boolean;
  };

export function FormField({
  label,
  htmlFor,
  hint,
  error,
  required,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label
        htmlFor={htmlFor}
        className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
      >
        {label}
        {required ? (
          <span className="ml-0.5 text-red-600 dark:text-red-400">*</span>
        ) : null}
      </label>

      {children}

      {error ? (
        <p className="text-xs text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-zinc-500 dark:text-zinc-400">{hint}</p>
      ) : null}
    </div>
  );
}
