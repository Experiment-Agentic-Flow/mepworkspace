/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

export interface FilterResponse {
  itemCount: number;
  missingCount: number;
  requestCount: number;
  items: FilterItem[];
}

export interface FilterItem {
  identifier: string;
  item: {
    count: number;
    valueCounts: ValueCount[];
  };
}

interface ValueCount {
  value: string;
  count: number;
}
