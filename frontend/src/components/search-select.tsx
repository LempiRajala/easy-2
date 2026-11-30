"use client";

import { useMemo } from "react";
import Select, {
  type SingleValue,
  type StylesConfig,
} from "react-select";
import { cn } from "@/utils";

export type SearchSelectOption<T extends string | number = number> = {
  value: T;
  label: string;
};

type SearchSelectProps<T extends string | number> = {
  options: SearchSelectOption<T>[];
  value: T | null;
  onChange: (value: T | null) => void;
  onBlur?: () => void;
  placeholder?: string;
  noOptionsMessage?: string;
  isLoading?: boolean;
  isDisabled?: boolean;
  inputId?: string;
  name?: string;
  invalid?: boolean;
  className?: string;
  "aria-describedby"?: string;
};

function createSelectStyles<
  T extends string | number,
>(): StylesConfig<SearchSelectOption<T>, false> {
  return {
    control: (base, state) => ({
      ...base,
      minHeight: 40,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: state.isFocused
        ? "var(--select-text)"
        : "var(--select-border)",
      backgroundColor: "var(--select-bg)",
      boxShadow: state.isFocused ? "0 0 0 2px var(--select-ring)" : "none",
      transition: "border-color 120ms ease, box-shadow 120ms ease",
      "&:hover": {
        borderColor: state.isFocused
          ? "var(--select-text)"
          : "var(--select-muted)",
      },
    }),
    valueContainer: (base) => ({
      ...base,
      padding: "0 12px",
    }),
    placeholder: (base) => ({
      ...base,
      margin: 0,
      color: "var(--select-muted)",
    }),
    singleValue: (base) => ({
      ...base,
      margin: 0,
      color: "var(--select-text)",
    }),
    input: (base) => ({
      ...base,
      margin: 0,
      padding: 0,
      color: "var(--select-text)",
    }),
    indicatorsContainer: (base) => ({
      ...base,
      height: 38,
    }),
    indicatorSeparator: (base) => ({
      ...base,
      backgroundColor: "var(--select-border)",
    }),
    dropdownIndicator: (base) => ({
      ...base,
      padding: 8,
      color: "var(--select-muted)",
      ":hover": { color: "var(--select-text)" },
    }),
    clearIndicator: (base) => ({
      ...base,
      padding: 8,
      color: "var(--select-muted)",
      ":hover": { color: "var(--select-text)" },
    }),
    loadingIndicator: (base) => ({
      ...base,
      color: "var(--select-muted)",
    }),
    menu: (base) => ({
      ...base,
      zIndex: 30,
      overflow: "hidden",
      borderRadius: 8,
      border: "1px solid var(--select-border)",
      backgroundColor: "var(--select-bg)",
      boxShadow: "0 12px 32px rgba(0, 0, 0, 0.14)",
    }),
    menuList: (base) => ({
      ...base,
      padding: 4,
    }),
    option: (base, state) => ({
      ...base,
      borderRadius: 6,
      padding: "8px 10px",
      cursor: "pointer",
      color: "var(--select-text)",
      backgroundColor: state.isSelected
        ? "var(--select-selected)"
        : state.isFocused
          ? "var(--select-hover)"
          : "transparent",
      ":active": {
        backgroundColor: "var(--select-selected)",
      },
    }),
    noOptionsMessage: (base) => ({
      ...base,
      padding: "10px 12px",
      color: "var(--select-muted)",
    }),
    loadingMessage: (base) => ({
      ...base,
      padding: "10px 12px",
      color: "var(--select-muted)",
    }),
  };
}

export function SearchSelect<T extends string | number>({
  options,
  value,
  onChange,
  onBlur,
  placeholder = "Select an option",
  noOptionsMessage = "No options found",
  isLoading = false,
  isDisabled = false,
  inputId,
  name,
  invalid = false,
  className,
  "aria-describedby": ariaDescribedBy,
}: SearchSelectProps<T>) {
  const styles = useMemo(() => createSelectStyles<T>(), []);
  const selected = options.find((option) => option.value === value) ?? null;

  const handleChange = (option: SingleValue<SearchSelectOption<T>>) => {
    onChange(option?.value ?? null);
  };

  return (
    <Select<SearchSelectOption<T>, false>
      inputId={inputId}
      instanceId={inputId ?? name}
      name={name}
      aria-describedby={ariaDescribedBy}
      aria-invalid={invalid || undefined}
      className={cn("text-sm", className)}
      classNamePrefix="campaign-select"
      options={options}
      value={selected}
      onChange={handleChange}
      onBlur={onBlur}
      placeholder={placeholder}
      isSearchable
      isClearable
      isDisabled={isDisabled}
      isLoading={isLoading}
      styles={styles}
      menuPlacement="auto"
      menuShouldScrollIntoView={false}
      noOptionsMessage={() =>
        isLoading ? "Loading..." : noOptionsMessage
      }
      loadingMessage={() => "Loading..."}
    />
  );
}
