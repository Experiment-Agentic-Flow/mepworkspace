/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, OnInit, EventEmitter, Output } from '@angular/core';
import { SliderFilter, SliderFilterItem } from '../../models/filter-slider';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { Subject } from 'rxjs/internal/Subject';

@Component({
  selector: 'mep-slider',
  templateUrl: './slider.component.html',
  styleUrls: ['./slider.component.scss'],
})
export class SliderComponent implements OnInit {
  @Input() set data(value: Array<SliderFilterItem>) {
    this.assignDataSource(value);
    if (value && value.length !== 0) {
      this.showLoadingScreen = false;
    } else {
      this.showLoadingScreen = true;
    }
  }
  @Input() filterData: SliderFilter;
  @Input() resetFiltersSubject = new Subject<any>();
  @Input() disabled = true;
  @Output() selection = new EventEmitter<any>();

  filterLabel: string;
  rangeLabels: any;
  tooltip: any;
  dataSource: DataSource;

  lowestValue: any;
  highestValue: any;
  currentLowValue: any;
  currentHighValue: any;
  selectedStartValue: any;
  selectedEndValue: any;

  showLoadingScreen = true;

  constructor() {}

  ngOnInit(): void {
    this.initializeFilterData();
    this.resetFiltersSubject.subscribe(() => {
      this.currentLowValue = this.lowestValue;
      this.currentHighValue = this.highestValue;
    });
  }

  handleValueChange(event: any) {
    if (!event) {
      return;
    }
    let start;
    let end;
    if (event.start > event.end) {
      start = event.end;
      end = event.start;
    } else {
      start = event.start;
      end = event.end;
    }
    this.selectedStartValue = start;
    this.selectedEndValue = end;
    this.selection.emit([start, end]);
  }

  private initializeFilterData() {
    if (!this.filterData) {
      return;
    }
    this.filterLabel = this.filterData.label;
    this.rangeLabels = {
      visible: true,
      position: 'top',
    };
    this.tooltip = {
      enabled: true,
    };
  }

  private assignDataSource(values: Array<SliderFilterItem>) {
    if (values && values.length > 0) {
      values = values.filter((value) => !value.disabled);
      values.sort((a, b) => +a.value - +b.value);

      this.lowestValue = values[0].value;
      this.highestValue = values[values.length - 1].value;

      this.currentLowValue = this.selectedStartValue >= this.lowestValue ? this.selectedStartValue : this.lowestValue;
      this.currentHighValue = this.selectedEndValue <= this.highestValue ? this.selectedEndValue : this.highestValue;

      this.dataSource = new DataSource({
        store: new ArrayStore({
          data: values,
          key: 'id',
        }),
      });

      this.disabled = values.length <= 1;
    }
  }
}
