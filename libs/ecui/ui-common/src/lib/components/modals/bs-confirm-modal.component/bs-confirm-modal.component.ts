import { Component, Input, Output, EventEmitter } from "@angular/core"
import { BaseModalData, BsBaseModal } from "../bs-base-modal";
import { TextInputLogic } from "../../textinput/logic/text-input-logic";
import { KeyboardEventKey } from '../../common/keyboard';
import { FieldUtils } from "@hcworkspace/ecui/utils-common";
import { NgClass } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { TextInputErrorComponent } from "../../textinput/text-input-error/textinput-error.component";
import { PlusMinusTextInputComponent } from "../../plus-minus-textinput/plus-minus-textinput.component";
import { PrimaryButtonComponent } from "../../buttons/primary-button/primary-button.component";

export class ConfirmModalData extends BaseModalData {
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
    "./../bs-modal.css"
  ],
  imports: [NgClass, FormsModule, TextInputErrorComponent, PlusMinusTextInputComponent, PrimaryButtonComponent]
})
export class BsConfirmModalComponent extends BsBaseModal {
  validatorKey: (logic: any) => boolean;
  validatorBlur: (logic: any) => boolean;
  inputLength: number;

  @Input() showInput = true;
  @Input() placeHolder: string;
  @Input() isInputLabel = false;

  inputLabel: string;
  confirmText = "";

  @Input() inputType = "text";
  @Input() numberConfig: NumberConfig; // For number input only

  // May factor out these into text config
  private _value = "";
  get value() {
    return this._value;
  }
  set value(value: string) {
    this._hasChanges = true;
    this._value = value;

    if (this.validatorKey) {
      this.validatorKey(this);
    }
  }
  get hasValue(): boolean {
    return this._value.trim().length > 0;
  }

  private _hasChanges = false;
  get hasChanges() {
    return this._hasChanges;
  }

  focused = false;
  hoverErrorIcon = false;

  cancelText: string;
  @Output() cancelClicked = new EventEmitter<any>();

  // Error message
  errorCode = "";
  errorArgs: object | string[];
  get hasError() {
    return this.errorCode.length > 0;
  }

  get inputTooltip() {
    return this.hasValue ? this.value : '';
  }

  get okDisabled() {
    if (this.isInputLabel) {
      if (this.inputType === "text") {
        return this.validatorKey ? (this.hasError || !this.hasValue) : false;
      }
    } else {
      if (this.inputType === "text") {
        return this.validatorKey ? (this.hasError || !this.hasValue) : ! FieldUtils.sameLocaleLowerCase(this.value.trim(), this.confirmText);
      } else {
        return this.numberConfig ? this.numberConfig.okDisabled : true;
      }
    }
  }

  get borderBottom() {
    if (this.hasError) {
      return "2px solid #E72B2D";
    } else if (this.focused) {
      return "2px solid #009AD9";
    } else {
      return "2px solid #DCDCDD";
    }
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

  hide() {
    super.hide();
  }

  onCancel() {
    this.cancelClicked.emit(this.eventArgs);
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
      if (event.key === KeyboardEventKey.Enter) {
        if (this.hasChanges) {
          this.validatorBlur(this);
          if (!this.hasError && !this.okDisabled) {
            this.onOk();
          }
        }
      } else if (event.key === KeyboardEventKey.Tab) {
        this.validatorBlur(this);
      }
    } else if (event.key === KeyboardEventKey.Enter && !this.okDisabled) {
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
  incrementalMaxValue: number;
  logic: TextInputLogic;

  onFocusOut() {
    if (this.logic.value === '') {
      this.logic.revertToOriginal();
    }
  }

  get okDisabled(): boolean {
    return this.logic ? (!this.logic.hasValue || this.logic.hasError) : true;
  }
}
