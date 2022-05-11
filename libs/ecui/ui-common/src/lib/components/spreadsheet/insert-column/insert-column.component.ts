import { Component, Output, EventEmitter, ViewChild, ElementRef, Input, AfterViewChecked } from '@angular/core';

import { DisplayCategory, FocusHelper } from "@hcworkspace/ecui/utils-common";
import { FieldInfoSelectionMode, FieldInfoHeaderMode } from 'libs/ecui/ui-common/src/lib/components/field-list/field-list.model';
import { TextInputLogic } from 'libs/ecui/ui-common/src/lib/components/textinput/logic/text-input-logic';

@Component({
  selector: 'twineworkspace-insert-column',
  templateUrl: './insert-column.component.html',
  styleUrls: ['./insert-column.component.scss']
})
export class InsertColumnComponent implements AfterViewChecked{

  @ViewChild('insertColumnContainer') insertColumnContainer: ElementRef;
  //insertColumns: { [key: string]: InsertEstimateItemColumn[] } = {};
  //allcolumns = [];//allcolumns: InsertEstimateItemColumn[] = [];
  //nonCategoryColumns: InsertEstimateItemColumn[] = [];
  //categories: InsertColumnCategory[] = [];
  @Output() close = new EventEmitter();
  fieldSelectionMode: FieldInfoSelectionMode = FieldInfoSelectionMode.Multiple;
  fieldHeaderMode: FieldInfoHeaderMode = FieldInfoHeaderMode.GroupHeader;
  selectedIds: string[];

  searchTextLogic: TextInputLogic = new TextInputLogic();
  searchTextMinLength: number = 1;
  focusHelper: FocusHelper;

  get rightIcon() {
    return this.searchTextLogic.hasValue? 'cancel' : '';
  }

  // Pass it as an Input instead of argument of init() to avoid strange problem of undefined
  @Input() insertColumnManager: InsertColumnManager;

  constructor() {
    this.focusHelper = new FocusHelper();
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }

  init() {
    this.searchTextLogic.setInitialValue('');
    // let knownCategories = ['', KnownCategory.visibleColumns().title, KnownCategory.wbsType().title]
    // this.allcolumns = [...this._viewState.insertColumns.sort((c1, c2) => {
    //   let index1 = knownCategories.indexOf((c1.category || '').trim());
    //   let index2 = knownCategories.indexOf((c2.category || '').trim());

    //   if (index1 >= 0 && index2 >= 0) {
    //     let index = index1 - index2;
    //     return ((index > 0) ? 1 : (index) < 0 ? -1 : 0);
    //   }

    //   return ((index1 > -1) ? -1 : (index2 > -1) ? 1 : 0);
    // })];
    this.selectedIds = [];
    //this.allcolumns = [ "dummy" ];
    }

/*
  onInsertColumn() {
    let selectedColumns = this._viewState.insertColumns.filter(column => this.selectedIds.indexOf(column.binding) > -1);

    if (selectedColumns && selectedColumns.length > 0) {
      selectedColumns.forEach(column => { column.isAdded = true; });
      this._viewState.onInsertColumn(...selectedColumns);

      this.onClose();
    }
  }
*/
  onInsertColumn() {
    if (this.insertColumnManager && this.insertColumnManager.insertedCallback)
      this.insertColumnManager.insertedCallback(this.selectedIds);

    this.onClose();
  }

  onClose() {
    this.close.emit();
  }

  onSelectedFieldIds(selectedIds: string[]) {
    this.selectedIds = selectedIds || [];

    if (this.fieldSelectionMode === FieldInfoSelectionMode.Single) {
      this.onInsertColumn();
    }
  }

  get displayCategories(): DisplayCategory[] {
    return this.insertColumnManager ? this.insertColumnManager.displayCategories : [];
  }

  get disabledMembers(): string[] {
    return this.insertColumnManager ? this.insertColumnManager.disabledMembers : [];
  }

  clearAndFocus() {
    this.searchTextLogic.value = '';
    this.searchTextLogic.clearError();

    // Input has focus when clicking clear, so give time for focusout to finish
    //FocusHelper.timeoutFocus('searchTextInput', 250);
    this.focusHelper.requestFocusOnId('searchTextInput');
  }

/*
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
*/
  onSearchedCount(value: number) {
    // Set error if applicable
    this.searchTextLogic.errorCode = this.searchTextLogic.hasValue && value === 0? 'noMatchesFound' : '';
  }
}

export class InsertColumnManager {
  displayCategories: DisplayCategory[] = [];
  disabledMembers: string[] = [];
  insertedCallback: (selected: any[]) => void;
}
