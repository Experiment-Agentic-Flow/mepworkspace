import { Component, EventEmitter, Output, ChangeDetectionStrategy } from '@angular/core';
import { PrimaryButtonComponent, SortingColumnHeadersLogic } from '@hcworkspace/ecui/ui-common';
import { ColumnInfo } from '@hcworkspace/ecui/utils-common-model';

import { ClickOnEnterOrSpaceDirective } from '@hcworkspace/ecui/utils-common';

@Component({
  selector: 'table-popup',
  templateUrl: './table-popup.component.html',
  styleUrls: ['./table-popup.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ClickOnEnterOrSpaceDirective, PrimaryButtonComponent],
})
export class TablePopupComponent {
  columnHeadersLogic = new SortingColumnHeadersLogic<object>();
  columnInfos: ColumnInfo[] = [];

  confirmText: string = 'Confirm';
  cancelText: string = 'Cancel';
  titleText: string;
  messageText: string;

  @Output() close = new EventEmitter<boolean>();

  constructor() {}

  onConfirm() {
    this.close.emit(true);
  }

  onCancel() {
    this.close.emit(undefined);
  }

  init(data: {
    columnInfos: ColumnInfo[];
    columnHeadersLogic: SortingColumnHeadersLogic<object>;
    headingText?: string;
    titleText?: string;
    confirmButton?: string;
    cancelButton?: string;
  }) {
    this.columnInfos = data.columnInfos;
    this.columnHeadersLogic = data.columnHeadersLogic;
    this.titleText = data.titleText;
    this.messageText = data.headingText;
    this.confirmText = data.confirmButton;
    this.cancelText = data.cancelButton;
  }
}
