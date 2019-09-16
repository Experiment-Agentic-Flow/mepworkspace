import { Component, Output, EventEmitter } from "@angular/core"
import { Key } from 'wijmo/wijmo';
import { TextInputLogic } from '../../common/textinput/TextInputLogic';
import { BsBaseModal, BaseModalData } from "./bs-base-modal"

export class ConfirmModalData extends BaseModalData 
{
  inputLogic: TextInputLogic;
  inputLength: number;

  inputLabel: string;
  confirmText: string;

  cancelText: string;
}

@Component({
  selector: "bs-confirm-modal",
  templateUrl: "./bs-confirm-modal.component.html",
  styleUrls: [
      "./bs-modal.css"
  ]
})
export class BsConfirmModalComponent extends BsBaseModal {
  inputLogic: TextInputLogic;
  inputLength: number;

  inputLabel: string;
  confirmText: string = "";
  inputText: string = "";

  cancelText: string;
  @Output() cancelClicked = new EventEmitter();

  get inputTooltip() {
    return (this.inputLogic && this.inputLogic.hasValue)? this.inputLogic.value : '';
}

  get okDisabled() {
    return this.inputLogic? 
      (this.inputLogic.hasError || !this.inputLogic.hasValue)
      :(this.inputText.trim().toLocaleLowerCase() !== this.confirmText.toLocaleLowerCase());
  }

  init(data: ConfirmModalData) {
    super.init(data);

    this.confirmText = data.confirmText;
    this.inputLabel = data.inputLabel;
    this.inputLogic = data.inputLogic;
    this.inputLength = data.inputLength
    this.cancelText = data.cancelText;
  }

  show() {
    super.show();

    setTimeout(() => {
      const input = document.getElementById(`logic-${this.id}`) as HTMLInputElement;
      if (input) {
        input.focus() 
      }
    }, 250);
  }

  onOk() {
    super.onOk();
    this.inputText = "";
  }

  onCancel() {
    this.cancelClicked.emit();
    this.hide();
    this.inputText = "";
  }

  onKeyUp(event: KeyboardEvent) {
    if (event.keyCode == Key.Enter && !this.okDisabled) {
      this.onOk();
    }
  }
}