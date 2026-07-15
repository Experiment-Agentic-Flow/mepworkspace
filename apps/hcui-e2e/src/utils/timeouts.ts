/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * Maximum time (ms) to wait for blocking overlay elements
 * (`.mep-spinner-background`, `.dx-loadpanel`, `mep-connection-interrupted`)
 * to become hidden before attempting a page interaction.
 */
export const OVERLAY_WAIT_TIMEOUT_MS = 30_000;

/**
 * Maximum time (ms) to wait for a DevExtreme `calculateDisplayValue` column
 * to resolve its lazy network lookup and render the human-readable cell text
 * (e.g. the `drawingId` column resolving a drawing UUID to its display name).
 */
export const CELL_DISPLAY_VALUE_TIMEOUT_MS = 60_000;
