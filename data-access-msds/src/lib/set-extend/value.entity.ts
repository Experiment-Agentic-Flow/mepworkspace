/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

export class Value {
  // TODO MMAR: Rename value to display_value
  value: any;
  disabled = false;
  dictionary: Properties[] = [];
  // TODO MMAR:Verify if this should be nullable
  sortingValue?: any;
  // TODO MMAR: Rename type to unit
  type?: any;
}

export class Properties {
  category: string;
  manufacturer: string;
}
