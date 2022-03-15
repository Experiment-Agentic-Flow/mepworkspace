/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { PropertyPath } from '@hcworkspace/teklamep/shared/content-service';
import { DropdownFilter, FilterType, SliderFilter } from '@hcworkspace/teklamep/shared/filters';

export class CbDropdownFilter extends DropdownFilter {
  constructor(
    filterType: FilterType.SearchDropdown | FilterType.CheckboxDropdown,
    filterLabel: string,
    propertyPath: PropertyPath,
    itemsAreGrouped = false,
    sortGroupsDescending = false
  ) {
    super();
    this.filterType = filterType;
    this.label = filterLabel;
    this.propertyPath = propertyPath;
    this.isGrouped = itemsAreGrouped;
    this.sortGroupsDescending = sortGroupsDescending;
  }
  propertyPath: PropertyPath;
}

export class CbSliderFilter extends SliderFilter {
  constructor(filterLabel: string, propertyPath: PropertyPath) {
    super();
    this.label = filterLabel;
    this.propertyPath = propertyPath;
    this.filterType = FilterType.Slider;
  }
  propertyPath: PropertyPath;
  filterType: FilterType;
}
