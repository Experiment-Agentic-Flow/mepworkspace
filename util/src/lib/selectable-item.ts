/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { MeasureUnit } from './measure-unit';

export class SelectableItem {
  displayValue: string;
  value: string;
  measureUnit: MeasureUnit;
  sortingValue?: string;
  disabled: boolean;
  softSelected: boolean;
}
