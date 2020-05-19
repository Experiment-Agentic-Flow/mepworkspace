import { Component, Input, Output, EventEmitter } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { TextInputLogic, TextInputValidator } from '@hcworkspace/twine-libraries';
import { ViewInfo, ViewInfoType } from "../estimate/spreadsheet/view/ViewInfo";

@Component({
  selector: 'view-popup',
  templateUrl: './view-popup.component.html',
  styleUrls: [
    './view-popup.component.css',
    '../../../../../twine-libraries/src/lib/common/modals/bs-modal.css'
  ]
})
export class ViewPopupComponent {
  @Input() id: string;
  @Output() close = new EventEmitter();

  operation: string;
  view: ViewInfo;
  readonly name = new TextInputLogic();

  okText: string = "OK";
  cancelText: string = "Cancel";

  constructor(private translation: TranslocoService) {
    this.cancelText = this.translation.translate('cancel');
    this.okText = this.translation.translate('ok');
  }

  init(operation: string, view: ViewInfo) {
    this.operation = operation;
    this.view = view;
    this.name.value = view.name;
  }

  get okDisabled() {
    return this.name.hasError || !this.name.hasValue;
  }

  onOk() {
    this.close.emit([this.operation, this.name.value]);
  }

  onCancel() {
    this.close.emit(undefined);
  }

  changeName() {
    console.log("changeName", this.name.value)
  }
}