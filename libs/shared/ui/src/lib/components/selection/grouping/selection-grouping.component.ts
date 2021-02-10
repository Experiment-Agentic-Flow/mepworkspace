import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { DxPopupComponent } from 'devextreme-angular';
import { SelectionGroupingModel } from './selection-grouping.model';
import { GroupItemChange } from './group-item-selector/group-item-selector.component';

@Component({
  selector: 'mep-selection-grouping',
  templateUrl: './selection-grouping.component.html',
  styleUrls: ['./selection-grouping.component.scss'],
})
export class SelectionGroupingComponent implements OnInit {
  @Input() positionTarget: string;
  @Input() title = 'Items Grouping';
  @Input() addGroupingPlaceholder = 'Add grouping';
  @Input() clearAllButtonLabel = 'Clear All';
  @Input() visible: boolean;
  @Input() availableList: SelectionGroupingModel[] = [];
  @Input() selectedIds: string[] = [];
  @Input() shading = true;

  @Output() selectedIdsChange = new EventEmitter<string[]>();
  @Output() selectionChanged = new EventEmitter<void>();
  @Output() dialogHidden = new EventEmitter<void>();

  @ViewChild(DxPopupComponent, { static: true }) dxPopup: DxPopupComponent;

  dropdownLists: { [key: string]: SelectionGroupingModel[] };
  addGroupingList: SelectionGroupingModel[] = [];

  constructor() {}

  ngOnInit() {
    this.buildDropdownLists();
  }

  onContentReady(e) {
    const contentElement = e.component.content();
    contentElement.style.padding = '0';
  }

  onDialogHidden(e) {
    this.dialogHidden.emit();
  }

  buildDropdownLists() {
    const newDropdownLists: { [key: string]: SelectionGroupingModel[] } = {};
    for (let i = 0; i < this.selectedIds.length; i++) {
      const selectedId = this.selectedIds[i];
      const dropdownList = this.availableList.filter((al) => al.id === selectedId || !this.selectedIds.includes(al.id));
      newDropdownLists[selectedId] = dropdownList;
    }
    this.dropdownLists = newDropdownLists;

    this.addGroupingList = this.availableList.filter((al) => !this.selectedIds.includes(al.id));
  }

  onItemSelectionChanged(e: GroupItemChange) {
    this.selectedIds[e.index] = e.newId;
    this.buildDropdownLists();
    this.selectedIdsChange.emit(this.selectedIds);
    this.selectionChanged.emit();
  }

  onDeleteItem(index: number) {
    this.selectedIds.splice(index, 1);
    this.addGroupingList = [];
    setTimeout(() => {
      // Note: Necessary to prevent DX console errors
      this.buildDropdownLists();
      this.resizePopup();
      this.selectedIdsChange.emit(this.selectedIds);
      this.selectionChanged.emit();
    }, 100);
  }

  onAddGroupingValueChanged(e) {
    if (e.value) {
      this.selectedIds.push(e.value);
      this.addGroupingList = [];
      setTimeout(() => {
        // Note: Necessary to prevent DX console errors
        this.buildDropdownLists();
        this.resizePopup();
        this.selectedIdsChange.emit(this.selectedIds);
        this.selectionChanged.emit();
      }, 100);
    }
  }

  onClearAll() {
    this.selectedIds = [];
    this.addGroupingList = [];
    setTimeout(() => {
      // Note: Necessary to prevent DX console errors
      this.buildDropdownLists();
      this.resizePopup();
      this.selectedIdsChange.emit(this.selectedIds);
      this.selectionChanged.emit();
    }, 100);
  }

  resizePopup() {
    this.dxPopup.instance.repaint();
  }
}
