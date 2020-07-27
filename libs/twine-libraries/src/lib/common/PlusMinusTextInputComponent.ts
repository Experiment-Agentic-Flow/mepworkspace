import { Component, EventEmitter, Input, Output, ChangeDetectorRef, ElementRef } from "@angular/core"
import { Key } from "@grapecity/wijmo"
import { TextInputComponent } from "../common/textinput/TextInputComponent"
import { TextInputValidator } from "../common/textinput/TextInputLogic"

@Component({
    selector: "plusminus-text-input",
    templateUrl: "./PlusMinusTextInputComponent.html",
    styleUrls: [
        "../common/textinput/TextInputComponent.css",
        "./PlusMinusTextInputComponent.css"
    ]
})
export class PlusMinusTextInputComponent extends TextInputComponent {
    @Input() unitTextForNumber: string;
    //@Input() unitTextId: string;
    @Input() minimumValue: number;
    @Input() maximumValue: number;
    @Input() inputDisabled: boolean;
    @Input() plusButtonDisabled: boolean;
    @Input() minusButtonDisabled: boolean;

    @Output() onClickPlusEvent = new EventEmitter<any>();
    @Output() onClickMinusEvent = new EventEmitter<any>();
    @Output() index = new EventEmitter<any>();
    @Output() keyup = new EventEmitter<any>();
    @Output() onFocusOutEvent = new EventEmitter<any>();

    public hasMaximum: boolean;
    public hasMinimum: boolean;
    public increment: number;

    constructor(changeDetectionRef: ChangeDetectorRef, private _el: ElementRef) {
        super(changeDetectionRef);
        if (this.maxLength == undefined) {
            this.maxLength = 1;
        }

        this.increment = 1;
    }

    ngAfterViewInit() {
        this.hasMaximum = this.maximumValue != undefined;
        this.hasMinimum = this.minimumValue != undefined;

        //if (this.maxLength == undefined) {
        //    this.maxLength = 15;
        //    if (this.hasMaximum) {
        //        let text = this.maximumValue.toString();
        //        if (text.length > 0)
        //            this.maxLength = text.length
        //    }
        //}

        //if (this.unitText == undefined) {
        //    this.unitText = "";

        //    if (this.unitTextId) {
        //        let elem = document.getElementById(this.unitTextId);
        //        if (elem)
        //            this.unitText = elem.innerText;
        //    }
        //}


        if (this.textInput.validatorKey == undefined) {
            this.textInput.validatorKey = () => {
                if (this.textInput.value.trim().length > 0) {
                  const res = TextInputValidator.isNumber(this.textInput.value);
                  if (!res) {
                    this.textInput.errorCode = 'fieldMustBeNumeric';
                    return false;
                  }

                  this.textInput.errorCode = '';
                  return true;
                }
            };
        }

        if ((this.hasMinimum || this.hasMaximum) && this.textInput.validatorBlur == undefined) {
            this.textInput.validatorBlur = () => {
                this.textInput.errorCode = "";
                if (this.hasMaximum && this.textInput.integerValue > this.maximumValue ||
                    this.hasMinimum && this.textInput.integerValue < this.minimumValue) {

                    if (this.hasMaximum && this.hasMinimum)
                        this.textInput.errorCode = "fieldMustBeNumericInRange";
                    else if (this.hasMinimum)
                        this.textInput.errorCode = "fieldMustBeNumericGreaterThan";
                    else
                        this.textInput.errorCode = "fieldMustBeNumericLessThan";

                    this.textInput.errorArgs = { minimumValue: this.minimumValue, maximumValue: this.maximumValue };
                }

                if (this.textInput.hasError)
                    return false;

                return true;
            };
        }
    }

    onClickPlus(event) {
        let numberValue = parseInt(this.textInput.value, 10);
        if (isNaN(numberValue))
            numberValue = 0;

        let newValue = numberValue + this.increment;

        if (!this.hasMaximum || newValue <= this.maximumValue) {
            this.textInput.value = newValue.toString();
            this.textInput.commitChanges();
        }

        this.textInput.focused = true;
        this.onClickPlusEvent.emit();
    }

    onClickMinus(event) {
        let numberValue = parseInt(this.textInput.value, 10);
        if (isNaN(numberValue))
            numberValue = 0;

        let newValue = numberValue - this.increment;

        if (!this.hasMinimum || newValue >= this.minimumValue) {
            this.textInput.value = newValue.toString();
            this.textInput.commitChanges();
        }

        this.textInput.focused = true;
        this.onClickMinusEvent.emit();
    }

    onKeyUp(event: KeyboardEvent) {
        //if (event.keyCode <= Key.Delete)
        //    console.log(`ti(${this.id}).onKeyUp: ${event.keyCode}`);
        if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
            if (this.textInput.validatorBlur && this.textInput.validatorBlur())
                this.textInput.commitChanges();
            this.index.emit(this.textInput.value);
        }
    }

    onKeyUpPlus(event: KeyboardEvent) {
        if ((event.keyCode === Key.Enter) && !this.plusButtonDisabled) {
            this.onClickPlus(event);
        }
    }

    onKeyUpMinus(event: KeyboardEvent) {
        if ((event.keyCode === Key.Enter) && !this.minusButtonDisabled) {
            this.onClickMinus(event);
        }
    }

    onButtonKeyPress(event: KeyboardEvent) {
        if ((event.keyCode === Key.Enter || event.keyCode === Key.Space)) {
            event.stopPropagation();
            event.preventDefault();
        }
    }

    // Don't define onFocusOut unless it needs to override TextInputComponent's

    numericOnlyKeyPress(event: KeyboardEvent): boolean {
        let patt = /^([0-9])$/;
        let result = patt.test(event.key);
        return result;
    }

    numericOnlyPaste(event: ClipboardEvent): boolean {
      let patt = /^([0-9])$/;
      let result = patt.test(event.clipboardData.getData('text/plain'));
      return result;
  }
}

