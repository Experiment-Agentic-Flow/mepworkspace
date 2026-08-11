import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoService, TranslocoDirective } from '@jsverse/transloco';
import { selectionInfo } from './selection-info';
import { SourceInfo } from './source-info';
import {
  BsComboBoxComponent,
  CustomCheckBoxComponent,
  IconButtonComponent,
  ModalAdapterComponent,
  PrimaryButtonComponent,
} from '@hcworkspace/ecui/ui-common';

import { ClickOnEnterOrSpaceDirective } from '@hcworkspace/ecui/utils-common';

@Component({
  selector: 'twineworkspace-select-dialogue',
  templateUrl: './select-dialog.component.html',
  styleUrls: ['./select-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    TranslocoDirective,
    IconButtonComponent,
    ClickOnEnterOrSpaceDirective,
    BsComboBoxComponent,
    CustomCheckBoxComponent,
    PrimaryButtonComponent,
  ],
})
export class SelectDialogComponent implements OnInit, ModalAdapterComponent {
  applyDisabled: boolean;
  rememberCheckBox = false;
  dropdownSelectionInfo: selectionInfo[];
  popupMessage: string;
  modalInfo: SourceInfo;
  title: string;
  translationKeyPath = 'estimates.estimate.chooseCostCenterPopup.';

  @Input() id: string;
  @Output() close = new EventEmitter();
  @Output() applyClicked = new EventEmitter();

  constructor(public translation: TranslocoService) {}

  ngOnInit(): void {}

  init(data: { sourceInfo: SourceInfo; translationKeyPath?: string; popupMessage: string }) {
    this.dropdownSelectionInfo = [];
    this.modalInfo = new SourceInfo();
    if (data.sourceInfo && data.sourceInfo?.itemsSourceList?.length > 0) {
      this.modalInfo = data.sourceInfo;
      this.modalInfo.sourceItemCode = data.sourceInfo.sourceItemCode;
      this.modalInfo.sourceItemDescription = data.sourceInfo.sourceItemDescription;
      this.modalInfo.itemsSourceList = [...data.sourceInfo.itemsSourceList];
      data.sourceInfo.itemsSourceList.forEach((itemSource, index) => {
        if (itemSource.dropdownList?.length > 0) {
          this.dropdownSelectionInfo[index] = new selectionInfo();
          this.dropdownSelectionInfo[index].selectedId = itemSource.dropdownList[0].id;
        }
      });
      this.dropdownSelectionInfo?.forEach((info) => (info.sourceId = this.modalInfo.sourceId));
      // if there is an different transloco section, can apply it here
      if (data.translationKeyPath) {
        this.translationKeyPath = data.translationKeyPath;
      }

      this.popupMessage = data.popupMessage;
    }
  }

  onCancel() {
    this.close.emit();
  }

  onApply() {
    this.applyClicked.emit(this.dropdownSelectionInfo);
  }

  selectionChange(index: number, id: string) {
    this.dropdownSelectionInfo[index].selectedId = id;
  }
}
