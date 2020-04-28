/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { FilterItem } from './filter-item';

export class Entity extends FilterItem {
  manufacturerId: string;
  productLineId: string;
  category: string;
}
