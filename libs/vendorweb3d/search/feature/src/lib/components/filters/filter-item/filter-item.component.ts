import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DxSelectBoxTypes } from 'devextreme-angular/ui/select-box';
import { FilterItem } from '@hcworkspace/vendorweb3d/search/model';

@Component({
  selector: 'mep-filter-item',
  templateUrl: './filter-item.component.html',
  styleUrl: './filter-item.component.scss',
})
export class FilterItemComponent {
  @Input() filters: FilterItem[];
  @Input() activeValue: FilterItem;
  @Output() valueChanged = new EventEmitter<DxSelectBoxTypes.ValueChangedEvent>();
  currentValue: number;
  isExpanded = false;

  onValueChanged(event: DxSelectBoxTypes.ValueChangedEvent) {
    this.currentValue = event.value;
    this.valueChanged.emit(event);
  }

  onOpened() {
    this.isExpanded = true;
  }

  onClosed() {
    this.isExpanded = false;
  }
}
