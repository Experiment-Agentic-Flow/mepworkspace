import { Component, Output, EventEmitter, ViewChild, ElementRef, Input, AfterViewChecked } from '@angular/core';

import { ClickOnEnterOrSpaceDirective, DisplayCategory, FocusHelper } from "@hcworkspace/ecui/utils-common";
import { FieldInfoSelectionMode, FieldInfoHeaderMode, PrimaryButtonComponent, TextInputComponent, FieldListComponent, KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import { TextInputLogic } from '@hcworkspace/ecui/ui-common';
import { TranslocoDirective } from '@jsverse/transloco';


@Component({
  selector: 'twineworkspace-insert-column',
  templateUrl: './insert-column.component.html',
  styleUrls: ['./insert-column.component.scss'],
  imports: [TranslocoDirective, PrimaryButtonComponent, TextInputComponent, FieldListComponent, ClickOnEnterOrSpaceDirective]
})
export class InsertColumnComponent implements AfterViewChecked {

  @ViewChild('insertColumnContainer') insertColumnContainer: ElementRef;
  @Output() close = new EventEmitter();
  fieldSelectionMode: FieldInfoSelectionMode = FieldInfoSelectionMode.Multiple;
  fieldHeaderMode: FieldInfoHeaderMode = FieldInfoHeaderMode.GroupHeader;
  selectedIds: string[];

  searchTextLogic: TextInputLogic = new TextInputLogic();
  searchTextMinLength: number = 1;
  focusHelper: FocusHelper;

  get rightIcon() {
    return this.searchTextLogic.hasValue ? 'cancel' : '';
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
    this.selectedIds = [];
    this.focusHelper.requestFocusOnId('searchTextInput');    
  }

  onInsertColumn() {
    if (this.insertColumnManager && this.insertColumnManager.insertedCallback) {
      this.insertColumnManager.insertedCallback(this.selectedIds);
    }

    this.onClose();
  }

  onClose() {
    this.close.emit();
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Escape) 
      this.onClose();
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

  get hiddenMembers(): string[] {
    return this.insertColumnManager ? this.insertColumnManager.hiddenMembers : [];
  }

  clearAndFocus() {
    this.searchTextLogic.value = '';
    this.searchTextLogic.clearError();

    // Input has focus when clicking clear, so give time for focusout to finish
    //FocusHelper.timeoutFocus('searchTextInput', 250);
    this.focusHelper.requestFocusOnId('searchTextInput');
  }
  onSearchedCount(value: number) {
    // Set error if applicable
    this.searchTextLogic.errorCode = this.searchTextLogic.hasValue && value === 0 ? 'noMatchesFound' : '';
  }
}

export class InsertColumnManager {
  displayCategories: DisplayCategory[] = [];
  disabledMembers: string[] = [];
  hiddenMembers: string[] = [];
  insertedCallback: (selected: any[]) => void;
}
