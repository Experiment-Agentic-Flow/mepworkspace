import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { GroupingSelectionModel } from '../grouping-selection.model';

export class GroupItemChange {
  index: number;
  oldId: string;
  newId: string;
}

@Component({
  selector: 'mep-group-item-selector',
  templateUrl: './group-item-selector.component.html',
  styleUrls: ['./group-item-selector.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class GroupItemSelectorComponent {
  @Input() index: number;
  @Input() dropdownList: GroupingSelectionModel[];
  @Input() selectedId: string;

  @Output() selectionChanged = new EventEmitter<GroupItemChange>();
  @Output() deleteItem = new EventEmitter<number>();

  constructor() {}

  onValueChanged(e) {
    this.selectionChanged.emit({ index: this.index, oldId: e.previousValue, newId: e.value });
  }

  deleteGrouping() {
    this.deleteItem.emit(this.index);
  }
}
