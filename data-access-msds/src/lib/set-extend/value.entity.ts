/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

export class Value {
  value: any;
  sortingValue?: any;
  type?: any;
  disabled = false;
  categories: Set<string>;
  manufacturers: Set<string>;
}
