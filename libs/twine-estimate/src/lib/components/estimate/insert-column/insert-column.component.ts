import { Component, OnInit, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { InsertEstimateItemColumn, InsertColumnCategory, KnownCategory } from '../../../models/estimate-model';
import { ViewState } from '../view/ViewState';
import * as $ from "jquery";
import { FieldInfo, FieldInfoSelectionMode, FieldInfoHeaderMode } from '../field-list/field-list.model';

@Component({
  selector: 'hcworkspace-insert-column',
  templateUrl: './insert-column.component.html',
  styleUrls: ['./insert-column.component.scss']
})
export class InsertColumnComponent implements OnInit {

  constructor(public _viewState: ViewState) {

  }
  @ViewChild('insertColumnContainer', { static: false }) insertColumnContainer: ElementRef;
  insertColumns: { [key: string]: InsertEstimateItemColumn[] } = {};
  allcolumns: InsertEstimateItemColumn[] = [];
  nonCategoryColumns: InsertEstimateItemColumn[] = [];
  categories: InsertColumnCategory[] = [];
  @Output() close = new EventEmitter();
  fieldSelectionMode: FieldInfoSelectionMode = FieldInfoSelectionMode.Multiple;
  fieldHeaderMode: FieldInfoHeaderMode = FieldInfoHeaderMode.GroupHeader;
  selectedIds: string[];

  ngOnInit() {
  }

  init() {
    this.allcolumns = [...this._viewState.insertColumns];
  }

  onInsertColumn() {
    let selectedColumns = this._viewState.insertColumns.filter(column => this.selectedIds.indexOf(column.binding) > -1);

    if (selectedColumns && selectedColumns.length > 0) {
      selectedColumns.forEach(column => { column.isAdded = true; });
      this._viewState.onInsertColumn(...selectedColumns);
      this.onClose();
    }
  }

  onClose() {
    this.close.emit();
  }

  onSelectedFieldIds(selectedIds: string[]) {
    this.selectedIds = selectedIds || [];

    if (this.fieldSelectionMode == FieldInfoSelectionMode.Single) {
      this.onInsertColumn();
    }
  }

  getFieldInfo(columns: InsertEstimateItemColumn[]): FieldInfo[] {
    let fields = []

    if (columns && columns.length > 0) {
      fields = columns.filter(column => !column.disabledColumn).map(column => {
        let field = new FieldInfo();
        field.key = column.binding;
        field.displayName = column.headerName;
        field.isChecked = field.isDisabled = column.isAdded;
        field.headerIcon = column.icon;
        field.headerName = column.category;
        return field;
      })
    }

    return fields
  }
}
