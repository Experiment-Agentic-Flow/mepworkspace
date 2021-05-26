/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { FilterType } from './filter-type';

export class DropdownFilterItem {
  constructor(id: string, name: string, group?: string) {
    this.id = id;
    this.name = name;
    this.group = group ? group : this.group;
  }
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
