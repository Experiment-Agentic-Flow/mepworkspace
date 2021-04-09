import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { SelectionGroupingModel } from './selection-grouping.model';
import { GroupItemChange } from './group-item-selector/group-item-selector.component';
import { DxSelectBoxComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-selection-grouping',
  templateUrl: './selection-grouping.component.html',
  styleUrls: ['./selection-grouping.component.scss'],
})
export class SelectionGroupingComponent implements OnInit {
  @Input() title = 'Items Grouping';
  @Input() addGroupingPlaceholder = 'Add grouping';
  @Input() clearAllButtonLabel = 'Clear All';
  @Input() availableList: SelectionGroupingModel[] = [];
  @Input() selectedIds: string[] = [];

  @Output() selectedIdsChange = new EventEmitter<string[]>();
  @Output() onSelectionChange = new EventEmitter<void>();

  @ViewChild('addGrouping') addGrouping: DxSelectBoxComponent;

  dropdownLists: { [key: string]: SelectionGroupingModel[] };
  addGroupingList: SelectionGroupingModel[] = [];

  constructor() {}

  ngOnInit() {
    this.buildDropdownLists();
  }

  private buildDropdownLists() {
    const newDropdownLists: { [key: string]: SelectionGroupingModel[] } = {};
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
