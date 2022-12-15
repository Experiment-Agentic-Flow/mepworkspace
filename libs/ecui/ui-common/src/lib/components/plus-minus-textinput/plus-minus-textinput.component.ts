import { Component, EventEmitter, Input, Output, ChangeDetectorRef, ElementRef, AfterViewInit } from "@angular/core"
import { TextInputComponent } from "../textinput/textinput.component";
import { KeyboardEventKey } from '../common/keyboard';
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

    //public hasMaximum: boolean;
    //public hasMinimum: boolean;
    public increment: number;

    constructor(changeDetectionRef: ChangeDetectorRef, clipboard: SpreadsheetClipboard) {
        super(changeDetectionRef, clipboard);
        if (this.maxLength === undefined) {
            this.maxLength = 15;
        }

        this.increment = 1;
    }

    onClickPlus(event) {
        let numberValue = this.textInput.floatingPointValue;
        let minimumValue = this.textInput?.numberMinimumValue;
        let maximumValue = this.textInput?.numberMaximumValue;
        let hasMinimum = minimumValue != undefined;
        let hasMaximum = maximumValue != undefined;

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

        if (!hasMaximum || newValue <= maximumValue) {
            this.textInput.setValueDirect(newValue);
            this.textInput.commitChanges();
        } else if(hasMaximum && newValue <= this.incrementalMaxValue) {
            this.textInput.setValueDirect(newValue);
            this.textInput.commitChanges();
            this.textInput.errorCode = "fieldMustBeNumericGreaterThan";
        }

        if (hasMaximum && newValue > maximumValue ||
            hasMinimum && newValue < minimumValue) {

            if (hasMaximum && hasMinimum)
                this.textInput.errorCode = "fieldMustBeNumericInRange";
            else if (hasMinimum)
                this.textInput.errorCode = "fieldMustBeNumericGreaterThan";
            else
                this.textInput.errorCode = "fieldMustBeNumericLessThan";

            this.textInput.errorArgs = { minimumValue: minimumValue, maximumValue: maximumValue };
        }

        this.textInput.focused = true;
        this.onClickPlusEvent.emit();
    }

    onClickMinus(event) {
        let numberValue = this.textInput.floatingPointValue;
        let minimumValue = this.textInput?.numberMinimumValue;
        let hasMinimum = minimumValue != undefined;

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

        if (!hasMinimum || newValue >= minimumValue) {
            this.textInput.setValueDirect(newValue);
            this.textInput.commitChanges();
        }

        this.textInput.focused = true;
        this.onClickMinusEvent.emit();
    }

    onFocus() {
        this.textInput.focused = true;
    }
    onFocusOut() {
        this.textInput.focused = false;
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

