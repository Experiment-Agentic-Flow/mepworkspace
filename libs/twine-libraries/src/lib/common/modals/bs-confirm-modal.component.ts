import { Component, Input, Output, EventEmitter } from "@angular/core"
import { Key } from '@grapecity/wijmo';
import { BsBaseModal, BaseModalData } from "./bs-base-modal"
import { TextInputLogic } from "../textinput/TextInputLogic";

export class ConfirmModalData extends BaseModalData
{
  // May switch back to TI when it supports not firing editComplete when clicking out
  validatorKey: (logic: any) => boolean;
  validatorBlur: (logic: any) => boolean;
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
  validatorKey: (logic: any) => boolean;
  validatorBlur: (logic: any) => boolean;
  inputLength: number;

  @Input() showInput = true;
  inputLabel: string;
  confirmText: string = "";

  @Input() inputType = "text";
  @Input() numberConfig: NumberConfig;  // For number input only

  // May factor out these into text config
  private _value: string = "";
  get value() { return this._value; }
  set value(value: string) {
    this._hasChanges = true;
    this._value = value;

    if (this.validatorKey) {
      this.validatorKey(this);
    }
  }
  get hasValue(): boolean { return this._value.trim().length > 0; }

  private _hasChanges: boolean = false;
  get hasChanges() { return this._hasChanges; }

  focused: boolean = false;
  hoverErrorIcon: boolean = false;

  cancelText: string;
  @Output() cancelClicked = new EventEmitter();

  // Error message
  errorCode: string = "";
  errorArgs: object | string[];
  get hasError() { return this.errorCode.length > 0; }

  get inputTooltip() {
    return this.hasValue? this.value : '';
  }

  get okDisabled() {
    if (this.inputType == "text") {
      return this.validatorKey?
        (this.hasError || !this.hasValue)
        :(this.value.trim().toLocaleLowerCase() !== this.confirmText.toLocaleLowerCase());
    }
    else {
      return this.numberConfig? this.numberConfig.okDisabled : true;
    }
  }

  get borderBottom() {
    if (this.hasError)
      return "2px solid #E72B2D";
    else if (this.focused)
      return "2px solid #009AD9";
    else
      return "2px solid #DCDCDD";
  }

  init(data: ConfirmModalData) {
    super.init(data);

    this.confirmText = data.confirmText;
    this.inputLabel = data.inputLabel;
    this.validatorKey = data.validatorKey;
    this.validatorBlur = data.validatorBlur;
    this.inputLength = data.inputLength
    this.cancelText = data.cancelText;

    this.errorCode = '';
    this.focused = false;
    this._value = "";
    this._hasChanges = false;
  }

  show() {
    super.show();
    if (this.showInput) {
      const input = document.getElementById(`logic-${this.id}`) as HTMLInputElement;
      if (input) {
        input.focus()
      }
    }
  }

  onCancel() {
    this.cancelClicked.emit();
    this.hide();
  }
  get trimmedValue(): string {
    if (this.hasValue) {
      return this.value.trim().replace(/ +/g, " ");
    }
    return '';
  }
  onKeyDown(event: KeyboardEvent) {
    if (this.validatorBlur) {
      if (event.keyCode == Key.Enter) {
        if (this.hasChanges) {
          this.validatorBlur(this);
          if (!this.hasError && !this.okDisabled) {
            this.onOk();
          }
        }
      } else if (event.keyCode == Key.Tab) {
        this.validatorBlur(this);
      }
    } else if (event.keyCode == Key.Enter && !this.okDisabled) {
      this.onOk();
    }
  }

  onFocusOut() {
    this.focused = false;
    if (this.validatorBlur) {
      this.value = this.trimmedValue;
      this.validatorBlur(this);
    }
  }
}

export class NumberConfig {
  minimumValue: number;
  maximumValue: number;
  logic: TextInputLogic;

  onFocusOut() {
    if (this.logic.value == '') {
      this.logic.revertToOriginal();
    }
  }

  get okDisabled(): boolean {
    return this.logic? (!this.logic.hasValue || this.logic.hasError) : true;
  }
}