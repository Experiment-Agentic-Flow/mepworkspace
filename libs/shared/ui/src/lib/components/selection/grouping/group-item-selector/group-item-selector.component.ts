import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { SelectionGroupingModel } from '../selection-grouping.model';

export class GroupItemChange {
  index: number;
  oldId: string;
  newId: string;
}

@Component({
  selector: 'mep-group-item-selector',
  templateUrl: './group-item-selector.component.html',
  styleUrls: ['./group-item-selector.component.scss']
})
export class GroupItemSelectorComponent implements OnInit {
  @Input() index: number;
  @Input() dropdownList: SelectionGroupingModel[];
  @Input() selectedId: string;

  @Output() selectionChanged = new EventEmitter<GroupItemChange>();
  @Output() deleteItem = new EventEmitter<number>();

  constructor() { }

  ngOnInit() {
  }

  onValueChanged(e) {
    this.selectionChanged.emit({ index: this.index, oldId: e.previousValue, newId: e.value });
  }

  deleteGrouping() {
    this.deleteItem.emit(this.index);
  }
}
