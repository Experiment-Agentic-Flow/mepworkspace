/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * Dimension class
 */
export class Dimension {
  openingsDescriptions: Record<string, string[]>;
  openingsValues: Record<string, number[]>;
  connectionTypes: Record<string, number>;
  categoryData: Record<string, any>[];
}
