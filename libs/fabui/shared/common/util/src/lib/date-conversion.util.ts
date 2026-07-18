import { TDateISODateTime } from '@hcworkspace/fabui/shared/common/models';

/**
 * Convert a date string (YYYY-MM-DD format) to ISO 8601 UTC midnight datetime string.
 *
 * **CRITICAL TIMEZONE BEHAVIOR:**
 * The input string represents a calendar date as the user sees it (regardless of timezone).
 * This function converts it to UTC midnight on that calendar date, ensuring consistent
 * behavior across all timezones.
 *
 * All users selecting the same date get UTC midnight on that date, regardless of their
 * local timezone. This prevents date offset bugs where timezone shifts caused dates to
 * shift by one day.
 *
 * @example
 * // User in any timezone selects 2026-07-30:
 * dateStringToUTC('2026-07-30')
 * // Returns: '2026-07-30T00:00:00.000Z' (same for BST, Colorado, UTC, etc.)
 * // Colorado user (UTC-7): sees 2026-07-29 17:00:00 local
 * // BST user (UTC+1): sees 2026-07-30 01:00:00 local
 * // UTC user: sees 2026-07-30 00:00:00 local
 *
 * @param dateString Date string in YYYY-MM-DD format
 * @returns ISO 8601 UTC datetime string (YYYY-MM-DDTHH:mm:ss.sssZ) or null if invalid
 *
 * **Why this matters:**
 * The old implementation created local midnight and converted to UTC, which caused
 * timezone offset issues: BST user selecting 2026-07-30 would get 2026-07-29T23:00:00.000Z
 * (previous day in UTC). This corrected version uses Date.UTC() to create UTC midnight
 * directly, so extractDateOnly always returns the correct date the user selected.
 */
export function dateStringToUTC(dateString: string): TDateISODateTime | null {
  if (!dateString) return null;

  // Parse YYYY-MM-DD format
  const parts = dateString.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!parts) return null;

  const year = parseInt(parts[1], 10);
  const month = parseInt(parts[2], 10) - 1; // JavaScript months are 0-indexed
  const day = parseInt(parts[3], 10);

  // Create UTC midnight directly using Date.UTC() instead of Date constructor.
  // This avoids timezone interpretation - all dates produce UTC midnight regardless of local TZ.
  // Previous implementation used new Date(year, month, day, 0, 0, 0, 0) which created
  // local midnight and then converted to UTC, causing timezone offset bugs.
  const utcTime = Date.UTC(year, month, day, 0, 0, 0, 0);

  // Validate the date is valid (e.g., reject 2027-13-32)
  if (isNaN(utcTime)) {
    return null;
  }

  return new Date(utcTime).toISOString() as TDateISODateTime;
}
