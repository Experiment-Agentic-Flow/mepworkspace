/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { FilterItem } from './filter-item';
import { ProductLine } from './productline';

export class Manufacturer extends FilterItem {
  productLineList: Array<ProductLine>;
  categories: Array<string>;
  disabled = false;
}
