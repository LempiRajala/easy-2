import { twMerge } from 'tailwind-merge'
import { clsx, type ClassValue } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDateTime(value?: string): string {
  if (!value) return '—'

  const hasTimezone = /([zZ]|[+-]\d{2}:?\d{2})$/.test(value)
  const normalized = hasTimezone
    ? value
    : value.replace(' ', 'T') + 'Z'
  const date = new Date(normalized)

  if (Number.isNaN(date.getTime())) return value

  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(date)
}
