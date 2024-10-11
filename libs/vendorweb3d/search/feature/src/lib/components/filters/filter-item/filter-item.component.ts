import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DxSelectBoxTypes } from 'devextreme-angular/ui/select-box';
import { FilterItem } from '@hcworkspace/vendorweb3d/search/model';

@Component({
  selector: 'mep-filter-item',
  templateUrl: './filter-item.component.html',
  styleUrl: './filter-item.component.scss',
})
export class FilterItemComponent implements OnInit {
  @Input() filters: FilterItem[];
  @Input() activeValue: string;
  @Output() valueChanged = new EventEmitter<DxSelectBoxTypes.ValueChangedEvent>();
  currentValue: FilterItem;
  startElement: FilterItem;
  isExpanded = false;

  ngOnInit() {
    this.startElement = this.filters[0];
    this.currentValue = this.filters[0];
  }

  onValueChanged(event: DxSelectBoxTypes.ValueChangedEvent) {
    this.currentValue = this.filters.find((filter) => filter.key === event.value);
    this.valueChanged.emit(event);
  }

  onOpened() {
    this.isExpanded = true;
  }

  onClosed() {
    this.isExpanded = false;
  }
}
