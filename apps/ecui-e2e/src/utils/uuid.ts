/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

const UUID_V4_LIKE_PATTERN = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

/**
 * Returns true when the input is a canonical UUID-like string.
 */
export function isUuid(value: string | null | undefined): value is string {
  return typeof value === "string" && UUID_V4_LIKE_PATTERN.test(value);
}
