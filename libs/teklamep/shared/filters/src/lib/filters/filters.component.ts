/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AfterViewInit, Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { Subject } from 'rxjs';
import { FilterData } from './models/filter-data';
import { DropdownFilter } from './models/filter-dropdown';
import { SliderFilter } from './models/filter-slider';
import { FilterType } from './models/filter-type';

@Component({
  selector: 'mep-filters',
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.scss'],
})
export class FiltersComponent implements OnInit {
  @Input() filters = new FilterData();
  @Input() resetFiltersSubject = new Subject<any>();
  @Input() disabledFilters = false;
  @Output() selectionChanged = new EventEmitter<{ selection: any; filter: DropdownFilter | SliderFilter }>();
  @Output() resetFiltersAdditionalAction = new EventEmitter<any>();

  filterValues = new Array<{ filter: DropdownFilter | SliderFilter; value: any }>();

  constructor() {}

  ngOnInit(): void {
    this.filters.dataSource?.forEach((filter) => this.filterValues.push({ filter, value: undefined }));
  }

  public get filterType(): typeof FilterType {
    return FilterType;
  }

  /**
   * Disable reset button
   */
  disableResetButton(): boolean {
    const areFilters = this.filterValues.some((record) =>
      Array.isArray(record.value)
        ? record.filter instanceof SliderFilter
          ? record.filter.data[0].value !== record.value[0] ||
            record.filter.data[record.filter.data.length - 1].value !== record.value[1]
          : record.value.length !== 0
        : record.value
    );
    return !areFilters || this.disabledFilters;
  }

  /**
   * Resets filters
   */
  public resetFilters() {
    this.resetFiltersAdditionalAction.emit();
    this.resetFiltersSubject.next();
  }

  selectionChangeFilter(event, filter) {
    this.filterValues.find((item) => item.filter === filter).value = event;
    this.selectionChanged.emit({ selection: event, filter: filter });
  }
}
