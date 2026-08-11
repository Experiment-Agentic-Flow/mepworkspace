import { Component, EventEmitter, Input, OnInit, Output, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { GroupingSelectionModel } from './grouping-selection.model';
import { GroupItemChange } from './group-item-selector/group-item-selector.component';
import { DxSelectBoxComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-grouping-selection',
  templateUrl: './grouping-selection.component.html',
  styleUrls: ['./grouping-selection.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class GroupingSelectionComponent implements OnInit {
  @Input() title = 'Items Grouping';
  @Input() addGroupingPlaceholder = 'Add grouping';
  @Input() clearAllButtonLabel = 'Clear All';
  @Input() availableList: GroupingSelectionModel[] = [];
  @Input() selectedIds: string[] = [];

  @Output() selectedIdsChange = new EventEmitter<string[]>();
  @Output() onSelectionChange = new EventEmitter<void>();

  @ViewChild('addGrouping') addGrouping: DxSelectBoxComponent;

  dropdownLists: { [key: string]: GroupingSelectionModel[] };
  addGroupingList: GroupingSelectionModel[] = [];

  constructor() {}

  ngOnInit() {
    this.buildDropdownLists();
  }

  private buildDropdownLists() {
    const newDropdownLists: { [key: string]: GroupingSelectionModel[] } = {};
    for (let i = 0; i < this.selectedIds.length; i++) {
      const selectedId = this.selectedIds[i];
      const dropdownList = this.availableList.filter((al) => al.id === selectedId || !this.selectedIds.includes(al.id));
      newDropdownLists[selectedId] = dropdownList;
    }
    this.dropdownLists = newDropdownLists;

    this.addGroupingList = this.availableList.filter((al) => !this.selectedIds.includes(al.id));
  }

  private emitSelectedIds() {
    this.selectedIdsChange.emit(this.selectedIds);
    this.onSelectionChange.emit();
    this.buildDropdownLists();
  }

  onItemSelectionChanged(e: GroupItemChange) {
    this.selectedIds[e.index] = e.newId;
    this.emitSelectedIds();
  }

  onDeleteItem(index: number) {
    this.selectedIds.splice(index, 1);
    this.addGroupingList = [];
    this.emitSelectedIds();
  }

  onAddGroupingValueChanged(e) {
    if (e.value) {
      this.selectedIds.push(e.value);
      this.addGroupingList = [];
      this.emitSelectedIds();
      this.addGrouping.value = null;
    }
  }

  onClearAll() {
    this.selectedIds = [];
    this.addGroupingList = [];
    this.emitSelectedIds();
  }
}
