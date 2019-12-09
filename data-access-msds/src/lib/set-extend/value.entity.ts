/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

export class Value {
  value: any;
  disabled = false;
  dictionary = [];
  sortingValue?: any;
  type?: any;
}

export class Properties {
  category: string;
  manufacturer: string;
}
