import { BaseInputLogic } from "./BaseInputLogic"
import { LocaleFormats } from "../../app/estimating/spreadsheet/data/Region"

export class TextInputLogic extends BaseInputLogic {
    constructor(logicMode: TextInputLogicMode = TextInputLogicMode.Text, floatingPointFormat: string = "") {
        super();
        this.integerValue = 0;
        this.floatingPointValue = 0;
        this.floatingPointFormat = "N2";
        this.logicMode = logicMode;
        this._valueOriginal = undefined;
    }

    // optional, might make a derived class
    integerValue: number;
    floatingPointValue: number;
    floatingPointFormat: string;

    logicMode: TextInputLogicMode;

    dirty = false;

    // optional
    private _valueOriginal: string | undefined;
    revertToOriginal() {
        if (this._valueOriginal != undefined) {
            this._value = this._valueOriginal;
            this.dirty = false;
            this.parseNumberValues(this._value);

            this.validateKey();
            // seems we need to do this too because some things are tested only in blur,
            // and the revert might because a blur caused an error originally
            if (!this.hasError)
                this.validateBlur();
        }
    }

    commitChanges() {
        if (!this.hasError)
            this._valueOriginal = this._value;
    }

    get hasChanges() {
        return this._valueOriginal !== this._value;
    }

    // To hold value from inputs like project name or code
    private _value: string;
    get value() { return this._value; }
    set value(val: string) {
        this._value = val;
        this.dirty = true;
        this.validateKey();

        this.parseNumberValues(val);
    }

    // if you are supporting escape-key revert, you will want to
    // use this to initialize the value
    setInitialValue(val: string | number, validateKey: boolean = false) {
        if (typeof val == "number") {
            this._valueOriginal = LocaleFormats.getFormattedNumberText(val, this.floatingPointFormat);
            this._value = this._valueOriginal;
        } else {
            this._valueOriginal = val ? val : "";
            this._value = val;
            if (validateKey)
                this.validateKey();

            this.parseNumberValues(val);
        }
    }

    // this avoids setting the dirty flag
    setValueDirect(val: string) {
        this._value = val;
        this.validateKey();
        this.parseNumberValues(val);
    }

    get hasValue(): boolean { return this.value != undefined && this.value.length > 0; }
    get hasOptionFieldValue(): boolean { return this.value != undefined && this.value.length >= 0; }

    focused = false;
    // Indicate if input is ending during tab key down/up
    tabDown = false;

    // Functions to validate input and if error, set message and return false
    // For key event
    validatorKey: () => boolean;

    validateKey(): boolean {
        return this.validatorKey ? this.validatorKey() : true;
    }

    // For blur
    validatorBlur: () => boolean;

    validateBlur(): boolean {
        if (this.hasError)
            return false;

        const res = this.validatorBlur ? this.validatorBlur() : true;
        if (res)
            this.dirty = false;
        return res;
    }

    parseNumberValues(value: string) {
        if (this.logicMode == TextInputLogicMode.Integer) {
            this.integerValue = parseInt(value, 10);
        } else if (this.logicMode === TextInputLogicMode.FloatingPoint) {
            this.floatingPointValue = LocaleFormats.parseFloatFromFormat(value, this.floatingPointFormat);
        }
    }
}

export enum TextInputLogicMode {
    Text = 0,
    Integer = 1,
    FloatingPoint = 2
}
