import { Component, OnInit, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { InsertEstimateItemColumn, InsertColumnCategory, KnownCategory, SEARCH_TEXT_MIN_LENGTH } from '../../../models/estimate-model';
import { ViewState } from '../view/ViewState';
import * as $ from "jquery";
import { FieldInfo, FieldInfoSelectionMode, FieldInfoHeaderMode } from '../field-list/field-list.model';
import { TextInputLogic } from '@hcworkspace/twine-libraries';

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

  searchTextLogic: TextInputLogic = new TextInputLogic();
  searchTextMinLength: number = SEARCH_TEXT_MIN_LENGTH;

  ngOnInit() {
  }

  init() {
    this.searchTextLogic.setInitialValue('');
    let knownCategories = ['', KnownCategory.visibleColumns().title, KnownCategory.wbsType().title]
    this.allcolumns = [...this._viewState.insertColumns.sort((c1, c2) => {
      let index1 = knownCategories.indexOf((c1.category || '').trim());
      let index2 = knownCategories.indexOf((c2.category || '').trim());

      if (index1 >= 0 && index2 >= 0) {
        let index = index1 - index2;
        return ((index > 0) ? 1 : (index) < 0 ? -1 : 0);
      }

      return ((index1 > -1) ? -1 : (index2 > -1) ? 1 : 0);
    })];
    this.selectedIds = [];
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
