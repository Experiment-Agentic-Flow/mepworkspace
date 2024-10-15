import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DxSelectBoxTypes } from 'devextreme-angular/ui/select-box';
import { DEFAULT_FILTER_VALUE, FilterItem } from '@hcworkspace/vendorweb3d/search/model';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-filter-item',
  templateUrl: './filter-item.component.html',
  styleUrl: './filter-item.component.scss',
})
export class FilterItemComponent implements OnInit {
  @Input() filters: FilterItem[];
  @Input() activeValue: string;
  @Input() filterType: string;
  @Output() valueChanged = new EventEmitter<DxSelectBoxTypes.ValueChangedEvent>();
  currentValue: string;
  isExpanded = false;
  protected readonly DEFAULT_FILTER_VALUE = DEFAULT_FILTER_VALUE;

  constructor(private router: Router) {}

  ngOnInit() {
    this.setCurrentInitValue();
  }

  onValueChanged(event: DxSelectBoxTypes.ValueChangedEvent) {
    this.currentValue = this.filters.find((filter) => filter.key === event.value)?.key;
    this.valueChanged.emit(event);
  }

  setCurrentInitValue() {
    const filtersQueryParams = { ...this.router.routerState.snapshot.root.queryParams };
    this.currentValue = filtersQueryParams[this.filterType] || DEFAULT_FILTER_VALUE;
  }

  onOpened() {
    this.isExpanded = true;
  }

  onClosed() {
    this.isExpanded = false;
  }
}
