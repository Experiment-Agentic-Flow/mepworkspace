/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { FilterType } from './filter-type';

export class DropdownFilterItem {
  id: string;
  name: string;
  group?: string;
  disabled = false;
}

export class DropdownFilter {
  data: Array<DropdownFilterItem>;
  isGrouped: boolean;
  sortGroupsDescending: boolean;
  filterType: FilterType;
  label: string;

  groupName = 'group';
}
