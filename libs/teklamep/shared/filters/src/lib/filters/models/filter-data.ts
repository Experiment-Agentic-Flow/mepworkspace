/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DropdownFilter } from './filter-dropdown';
import { SliderFilter } from './filter-slider';

export class FilterData {
  dataSource: Array<DropdownFilter | SliderFilter> = [];
}
