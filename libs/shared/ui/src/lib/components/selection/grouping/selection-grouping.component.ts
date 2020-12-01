import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { DxPopupComponent } from 'devextreme-angular';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { SelectionGroupingModel } from './selection-grouping.model';
import { GroupItemChange } from './group-item-selector/group-item-selector.component';

@Component({
  selector: 'mep-selection-grouping',
  templateUrl: './selection-grouping.component.html',
  styleUrls: ['./selection-grouping.component.scss']
})
export class SelectionGroupingComponent implements OnInit {
  @Input() positionTarget: string;
  @Input() title: string;
  @Input() addGroupingPlaceholder = 'Add grouping';
  @Input() clearAllButtonLabel = 'Clear All';
  @Input() visible: boolean;

  @Input() availableList: SelectionGroupingModel[] = [];
  @Input() selectedIds: string[] = [];

  @Output() selectionChanged = new EventEmitter<string[]>();
  @Output() dialogHidden = new EventEmitter<void>();

  @ViewChild(DxPopupComponent, { static: true }) dxPopup: DxPopupComponent;

  itemsListDataSource: DataSource;
  dropdownLists: SelectionGroupingModel[][];

  addGroupingList: SelectionGroupingModel[] = [];

  constructor() { }

  ngOnInit() {
    this.buildDropdownLists();
  }

  onContentReady(e) {
    const contentElement = e.component.content();
    contentElement.style.paddingTop = '0';
    contentElement.style.paddingRight = '10px';
    contentElement.style.paddingBottom = '0';
    contentElement.style.paddingLeft = '10px';
  }

  onDialogHidden(e) {
    this.dialogHidden.emit();
    this.visible = true; //!!!
  }

  onDragEnd(e) {
  }

  buildDropdownLists() {
    const newDropdownLists: SelectionGroupingModel[][] = [];
    for (let i = 0; i < this.selectedIds.length; i++) {
      const selectedId = this.selectedIds[i]
      const dropdownList = this.availableList.filter(al => al.id === selectedId || !this.selectedIds.includes(al.id));
      newDropdownLists.push(dropdownList);
    }
    this.dropdownLists = newDropdownLists;

    this.addGroupingList = this.availableList.filter(al => !this.selectedIds.includes(al.id));

    this.itemsListDataSource = new DataSource({
      store: new ArrayStore({
        data: this.selectedIds
      }),
      paginate: false
    });
  }

  onItemSelectionChanged(e: GroupItemChange) {
    this.selectedIds[e.index] = e.newId;
    this.buildDropdownLists();
    this.selectionChanged.emit();
  }

  onItemDeleted(index: number) {
    this.selectedIds.splice(index, 1);
    this.buildDropdownLists();
    this.resizePopup();
    this.selectionChanged.emit();
  }

  onAddGroupingValueChanged(e) {
    if (e.value) {
      this.selectedIds.push(e.value);
      this.buildDropdownLists();
      this.resizePopup();
      this.selectionChanged.emit();
    }
  }

  onClearAll() {
    this.selectedIds = [];
    this.buildDropdownLists();
    this.resizePopup();
    this.selectionChanged.emit();
  }

  resizePopup() {
    if (this.dxPopup) {
      setTimeout(() => {
        this.dxPopup.instance.repaint();
      }, 200);
    }
  }
}
