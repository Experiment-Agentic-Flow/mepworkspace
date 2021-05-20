/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { Subject } from 'rxjs';
import { DropdownFilter } from './models/filter-dropdown';
import { SliderFilter } from './models/filter-slider';
import { FilterType } from './models/filter-type';

@Component({
  selector: 'mep-filters',
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.scss'],
})
export class FiltersComponent implements OnInit {
  @Input() filters = [];
  @Output() selectionChanged = new EventEmitter<{ selection: any; filter: DropdownFilter | SliderFilter }>();

  filterValues = new Array<{ filter: DropdownFilter | SliderFilter; value: any }>();
  resetFiltersSubject = new Subject<any>();
  disabledFilters = false;

  constructor() {}

  ngOnInit(): void {
    this.filters.forEach((filter) => this.filterValues.push({ filter, value: undefined }));
  }

  public get filterType(): typeof FilterType {
    return FilterType;
  }

  /**
   * Disable reset button
   */
  disableResetButton(): boolean {
    const areFilters = this.filterValues.some((record) =>
      Array.isArray(record.value) ? record.value.length != 0 : record.value
    );
    return !areFilters || this.disabledFilters;
  }

  /**
   * Resets filters
   */
  public resetFilters() {
    this.resetFiltersSubject.next();
  }

  selectionChangeFilter(event, filter) {
    this.filterValues.find((item) => item.filter === filter).value = event;
    this.selectionChanged.emit({ selection: event, filter: filter });
  }
}
