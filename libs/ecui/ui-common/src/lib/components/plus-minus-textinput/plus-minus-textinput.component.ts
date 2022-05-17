import { Component, EventEmitter, Input, Output, ChangeDetectorRef, ElementRef, AfterViewInit } from "@angular/core"
import { TextInputComponent } from "../textinput/textinput.component";
import { KeyboardEventKey } from '../common/keyboard';
import { TextInputValidator } from "../textinput/logic/text-input-logic";
import { FormatParse } from "@hcworkspace/ecui/utils-common";
import { SpreadsheetClipboard } from "../spreadsheet/spreadsheet-clipboard/spreadsheet-clipboard";

@Component({
    // tslint:disable-next-line: component-selector
    selector: "plusminus-text-input",
    templateUrl: "./plus-minus-textinput.component.html",
    styleUrls: [
        "./../textinput/textinput.component.css",
        "./plus-minus-textinput.component.scss"
    ]
})
export class PlusMinusTextInputComponent extends TextInputComponent implements AfterViewInit {
    @Input() unitTextForNumber: string;
    //@Input() unitTextId: string;
    @Input() minimumValue: number;
    @Input() maximumValue: number;
    @Input() inputDisabled: boolean;
    @Input() plusButtonDisabled: boolean;
    @Input() minusButtonDisabled: boolean;
    @Input() incrementBy: number;
    @Input() incrementalMaxValue: number;
    @Input() marginLeft: String= '30px';
    @Input() labelPositionChange = false;
    @Input() border: string;
    // tslint:disable-next-line: no-output-on-prefix
    @Output() onClickPlusEvent = new EventEmitter<any>();
    // tslint:disable-next-line: no-output-on-prefix
    @Output() onClickMinusEvent = new EventEmitter<any>();
    @Output() index = new EventEmitter<any>();
    @Output() keyup = new EventEmitter<any>();
    // tslint:disable-next-line: no-output-on-prefix
    @Output() onFocusOutEvent = new EventEmitter<any>();

    public hasMaximum: boolean;
    public hasMinimum: boolean;
    public increment: number;

    constructor(changeDetectionRef: ChangeDetectorRef, clipboard: SpreadsheetClipboard) {
        super(changeDetectionRef, clipboard);
        if (this.maxLength === undefined) {
            this.maxLength = 1;
        }

        this.increment = 1;
    }

    ngAfterViewInit() {
        this.hasMaximum = this.maximumValue !== undefined;
        this.hasMinimum = this.minimumValue !== undefined;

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


        if (this.textInput.validatorKey === undefined) {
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

        if ((this.hasMinimum || this.hasMaximum) && this.textInput.validatorBlur === undefined) {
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
        let numberValue = FormatParse.parseIntegerFromFormat(this.textInput.value, 'V12');
        
        //for duration logic in project creation wizard
        if (this.incrementBy !== undefined) {
            if (numberValue <= 11) {
                this.increment = 1;
            } else if (numberValue > 11) {
                this.increment = this.incrementBy;
            }
        }
        if (isNaN(numberValue))
            numberValue = 0;

        const newValue = numberValue + this.increment;

        if (!this.hasMaximum || newValue <= this.maximumValue) {
            this.textInput.setValueDirect(newValue);
            this.textInput.commitChanges();
        } else if(this.hasMaximum && newValue <= this.incrementalMaxValue) {
            this.textInput.setValueDirect(newValue);
            this.textInput.commitChanges();
            this.textInput.errorCode = "fieldMustBeNumericGreaterThan";
        }

        if (this.hasMaximum && newValue > this.maximumValue ||
            this.hasMinimum && newValue < this.minimumValue) {

            if (this.hasMaximum && this.hasMinimum)
                this.textInput.errorCode = "fieldMustBeNumericInRange";
            else if (this.hasMinimum)
                this.textInput.errorCode = "fieldMustBeNumericGreaterThan";
            else
                this.textInput.errorCode = "fieldMustBeNumericLessThan";

            this.textInput.errorArgs = { minimumValue: this.minimumValue, maximumValue: this.maximumValue };
        }

        this.textInput.focused = true;
        this.onClickPlusEvent.emit();
    }

    onClickMinus(event) {
        let numberValue = FormatParse.parseIntegerFromFormat(this.textInput.value, 'V12');

        //for duration logic in project creation wizard
        if (this.incrementBy !== undefined) {
            if (numberValue <= 12) {
                this.increment = 1;
            } else if (numberValue > 11) {
                this.increment = this.incrementBy;
            }
        }

        if (isNaN(numberValue))
            numberValue = 0;

        const newValue = numberValue - this.increment;

        if (!this.hasMinimum || newValue >= this.minimumValue) {
            this.textInput.setValueDirect(newValue);
            this.textInput.commitChanges();
        }

        this.textInput.focused = true;
        this.onClickMinusEvent.emit();
    }

    onKeyUp(event: KeyboardEvent) {
        //if (event.keyCode <= Key.Delete)
        //    console.log(`ti(${this.id}).onKeyUp: ${event.keyCode}`);
        if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
            if (this.textInput.validatorBlur && this.textInput.validatorBlur())
                this.textInput.commitChanges();
            this.index.emit(this.textInput.value);
        }
    }

    onKeyUpPlus(event: KeyboardEvent) {
        if ((event.key === KeyboardEventKey.Enter) && !this.plusButtonDisabled) {
            this.onClickPlus(event);
        }
    }

    onKeyUpMinus(event: KeyboardEvent) {
        if ((event.key === KeyboardEventKey.Enter) && !this.minusButtonDisabled) {
            this.onClickMinus(event);
        }
    }

    onButtonKeyPress(event: KeyboardEvent) {
        if ((event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space)) {
            event.stopPropagation();
            event.preventDefault();
        }
    }

    // Don't define onFocusOut unless it needs to override TextInputComponent's

    numericOnlyKeyPress(event: KeyboardEvent): boolean {
        const patt = /^([0-9])$/;
        const result = patt.test(event.key);
        return result;
    }

    numericOnlyPaste(event: ClipboardEvent): boolean {
        const patt = /^([0-9])$/;
        const result = patt.test(event.clipboardData.getData('text/plain'));
        return result;
    }
}

