/**
 * Connected Element Selection Types
 *
 * Shared types and constants for the grow selection and constrained selection features.
 */

import type { IndexStats } from './connectivity-index.service';
import type { ChainValidationResult } from '../../models/connected-selection-config.model';

/** Re-export IndexStats for consumers */
export type { IndexStats };

/**
 * Shipping/size constraints for constrained selection (e.g., fit-to-spool).
 */
export interface ShippingConstraints {
  maxLength: number;
  maxWidth: number;
  maxHeight: number;
}

/** Default shipping constraints (small spool, ~10ft) */
export const DEFAULT_SHIPPING_CONSTRAINTS: ShippingConstraints = {
  maxLength: 3000,
  maxWidth: 1200,
  maxHeight: 1200,
};

/** Small spool constraints */
export const SMALL_SPOOL_CONSTRAINTS: ShippingConstraints = {
  maxLength: 3000,
  maxWidth: 1200,
  maxHeight: 1200,
};

/** Medium spool constraints */
export const MEDIUM_SPOOL_CONSTRAINTS: ShippingConstraints = {
  maxLength: 6000,
  maxWidth: 1800,
  maxHeight: 1800,
};

/** Trailer/large spool constraints */
export const TRAILER_CONSTRAINTS: ShippingConstraints = {
  maxLength: 16000,
  maxWidth: 2500,
  maxHeight: 2700,
};

/**
 * Result of a grow/shrink selection operation.
 */
export interface GrowSelectionResult {
  success: boolean;
  addedElements: string[];
  totalSelected: number;
  message: string;
  action?: 'grow' | 'shrink';
  tier?: number;
  validation?: ChainValidationResult;
  removedElements?: string[];
  boundaryReached?: string;
}

/**
 * Result of boundary detection for an element.
 */
export interface BoundaryDetectionResult {
  isBoundary: boolean;
  type: 'none' | 'equipment' | 'isolation' | 'systemChange' | 'domainChange' | 'sizeChange';
  reason?: string;
}

/**
 * Result of a constrained selection (fit to shipping constraints).
 */
export interface ConstrainedSelectionResult {
  success: boolean;
  addedElements: string[];
  totalSelected: number;
  message: string;
  maxSizeReached?: boolean;
  dimensions?: { length: number; width: number; height: number };
}
