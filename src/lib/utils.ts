/**
 * Merge multiple class names, filtering out falsy values.
 */
export function cn(...inputs: (string | undefined | null | false | 0)[]): string {
  return inputs.filter(Boolean).join(" ");
}

/**
 * Format a Date object to a locale date string.
 */
export function formatDate(date: Date): string {
  return date.toLocaleDateString();
}
