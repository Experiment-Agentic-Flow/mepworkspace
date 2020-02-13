/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

export class Value {
  // we need to keep the original value for filtering in MepSchema
  value: any;
  // the display value will be the one showed in the UI and needs to be modified.
  displayValue: any;
  disabled = false;
  dictionary: Properties[] = [];
  sortingValue: any;
  unit?: any;
}

export class Properties {
  category: string;
  manufacturer: string;
}
