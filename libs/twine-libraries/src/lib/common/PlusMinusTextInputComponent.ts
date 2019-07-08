import { Component, EventEmitter, Input, Output, ViewChild, ChangeDetectorRef } from "@angular/core"
import { Key } from "wijmo/wijmo"
import { TextInputComponent } from "../common/textinput/TextInputComponent"
import { ErrorMessagesComponent } from "../common/errormessages/ErrorMessagesComponent";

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
    @Output() onClickPlusEvent = new EventEmitter<any>();
    @Output() onClickMinusEvent = new EventEmitter<any>();
    @Output() index = new EventEmitter<any>();
    @Output() keyup = new EventEmitter<any>();
    @Output() onFocusOutEvent = new EventEmitter<any>();

    public hasMaximum: boolean;
    public hasMinimum: boolean;
    public increment: number;

    constructor(changeDetectionRef: ChangeDetectorRef) {
        super(changeDetectionRef);
        if (this.maxLength == undefined) {
            this.maxLength = 15;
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
                const res = this.textInput.value.isInt();
                if (!res) {
                    this.textInput.errorCode = "FieldDataError_FieldMustBeNumeric";
                    return false;
                }

                this.textInput.errorCode = "";
                return true;
            };
        }

        if ((this.hasMaximum || this.hasMaximum) && this.textInput.validatorBlur == undefined) {
            this.textInput.validatorBlur = () => {
                this.textInput.errorCode = "";
                if (this.hasMaximum && this.textInput.integerValue > this.maximumValue ||
                    this.hasMinimum && this.textInput.integerValue < this.minimumValue) {

                    if (this.hasMaximum && this.hasMinimum)
                        this.textInput.errorCode = "FieldDataError_FieldMustBeNumericInRange";
                    else if (this.hasMinimum)
                        this.textInput.errorCode = "FieldDataError_FieldMustBeNumericGreaterThan";
                    else
                        this.textInput.errorCode = "FieldDataError_FieldMustBeNumericLessThan";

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

        if (!this.hasMaximum || newValue <= this.maximumValue)
            this.textInput.value = newValue.toString();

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
        }

        this.textInput.focused = true;
        this.onClickMinusEvent.emit();
    }
    onKeyUp(event: KeyboardEvent) {
        //if (event.keyCode <= Key.Delete)
        //    console.log(`ti(${this.id}).onKeyUp: ${event.keyCode}`);
        if (event.keyCode === Key.Enter) {
            this.index.emit(this.textInput.value);
        }
    }
    onFocusOut() {
        //if (!this.textInput.tabDown)
        {
            this.inputBlur();
            if (!this.textInput.hasError) {
                this.editCompleted(event);
                if (this.escapeKeyReverts)
                    this.textInput.commitChanges();

                this.setReadOnlyOnFocusIEFix(false);                
                this.focusout.emit();
            } else {
                // on error, focus can be (optionally!) forced back to the input
                if (this.restoreFocusOnError) {
                    // Retain focus regardless tab down or not
                    // FF requires setTimeout for focus to work
                    setTimeout(() => {
                        const input = document.getElementById(this.id) as HTMLInputElement;
                        if (input)
                            input.focus();
                    }, 10);
                } else {
                    this.setReadOnlyOnFocusIEFix(false);
                }
            }
        }
    }

}
