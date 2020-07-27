import { BaseInputLogic } from "./BaseInputLogic"
// import { LocaleFormats } from "./Region"

export enum TextInputLogicMode {
    Text = 0,
    Integer = 1,
    FloatingPoint = 2
}

export class TextInputLogic extends BaseInputLogic {
    constructor(logicMode: TextInputLogicMode = TextInputLogicMode.Text, floatingPointFormat: string = "", numberFormatterParser: NumberFormatterParser | undefined = undefined) {
        super();
        this.logicMode = logicMode;
        this._numberValue = 0;
        this._floatingPointFormat = "N2";
        this._valueOriginal = undefined;

        if (numberFormatterParser)
            this._numberFormatterParser = numberFormatterParser;
        else {
            // TODO: replace parseFloat once we have our oldtwine region stuff back in place
            this._numberFormatterParser = { formatNumber: (valueNumber: number, format: string) => valueNumber.toString(), parseNumber: (valueText: string, format: string) => parseFloat(valueText)}
        }

        if (logicMode === TextInputLogicMode.Integer){
            this.maxNumberLength = 15;
        } else if (logicMode === TextInputLogicMode.FloatingPoint){
            this.maxNumberLength = 30;
        }
    }

    private _value: string;
    private _valueOriginal: string | undefined;
    private _numberFormatterParser: NumberFormatterParser;
    private _numberValue: number;
    private _floatingPointFormat: string;

    public logicMode: TextInputLogicMode;
    public isFloatingPointThrowError: boolean = true;
    public dirty = false;
    public focused = false;
    public hoverErrorIcon = false;
    // Indicate if input is ending during tab key down/up
    public tabDown = false;
    // Functions to validate input and if error, set message and return false
    // For key event
    public validatorKey: () => boolean;
    // For blur
    public validatorBlur: () => boolean;

    // Turn it off if caller shows input error itself
    showError = true;

    // largest useful max integer is approx 9E^16, so we will go with 15 here
    // and for floats, 30 digits is quite reasonable
    maxNumberLength: number;

    // optional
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
    get value() { return this._value; }
    set value(val: string) {
        if (val != this._value) {
            this._value = val;
            this.dirty = true;
            this.parseNumberValues(val);
            this.validateKey();
            //if (!this.hasError)
        }
     }

    // if you are supporting escape-key revert, you will want to
    // use this to initialize the value
    setInitialValue(val: string | number, validateKey: boolean = false) {
        if (typeof val === "number") {
            this._valueOriginal = this._numberFormatterParser.formatNumber(val, this._floatingPointFormat);
            this._value = this._valueOriginal;
            this._numberValue = val;
        } else {
            this._valueOriginal = val ? val : "";
            this._value = val;
            if (validateKey)
                this.validateKey();

            this.parseNumberValues(val);
        }
    }

    // this avoids setting the dirty flag
    setValueDirect(val: string | number) {
        if (typeof val === "number") {
            this._value = this._numberFormatterParser.formatNumber(val, this._floatingPointFormat);
            this.validateKey();
            this._numberValue = val;
        } else {
            this._value = val;
            this.validateKey();
            this.parseNumberValues(val);
        }
    }

    get hasValue(): boolean { return this.value != null && this.value.trim().length > 0; }
    get hasOptionFieldValue(): boolean { return this.value != null && this.value.trim().length >= 0; }


    validateKey(): boolean {
        return this.validatorKey ? this.validatorKey() : true;
    }

    validateBlur(): boolean {
        if (this.hasError)
            return false;

        const res = this.validatorBlur ? this.validatorBlur() : true;
        if (res)
            this.dirty = false;
        return res;
    }

    public get integerValue() {
        return Math.round(this._numberValue);
    }

    public get floatingPointValue() {
        return this._numberValue;
    }

    // if we are handling a number, parse the text and store the number.  Show error if the text is not a number.
    parseNumberValues(value: string) {
        if (this.logicMode === TextInputLogicMode.Integer || this.logicMode === TextInputLogicMode.FloatingPoint) {
            let result = 0;
            let validNumber = true; // Valid for empty string
            value = value.trim();
            if (value) {
                validNumber = TextInputValidator.isNumber(value);
                if (this.logicMode === TextInputLogicMode.Integer) {
                    result = parseInt(value, 10);
                } else if (this.logicMode === TextInputLogicMode.FloatingPoint) {
                    result = this._numberFormatterParser.parseNumber(value, this._floatingPointFormat);
                }
            }

            if ((!validNumber || Number.isNaN(result)) && this.isFloatingPointThrowError) {
                this.errorCode = "fieldMustBeNumeric";
            } else {
                this.errorCode = "";
                this._numberValue = result;
            }
        }
    }
}

export interface NumberFormatterParser {
    formatNumber(valueNumber: number, format: string): string;
    // NOTE that a format string in TWINE can optionally contain locale info so we should pass it to parseNumber to ensure non-digit chars are parsed correctly
    parseNumber(valueText: string, format: string): number;
}

// Basic validators for text input, to be composited as complex ones for the likes of CL name.
// Suggested by Dan, key validation only concider accepted chars and max length, leaving others to blur one.
export class TextInputValidator {
    // 2nd param must match ErrorMessagesComponent's
    static validateMinLength(logic: TextInputLogic, minLength: number) {
        if (logic.value.length > 0 && logic.value.length < minLength) {
            logic.errorCode = 'fieldMustBeMoreChars';
            logic.errorArgs = { minLength: minLength };
            return false;
        }
        return true;
    }

    // Ditto
    static validateMaxLength(logic: TextInputLogic, maxLength: number) {
        if (logic.value.length > maxLength) {
            logic.errorCode = 'fieldMustBeFewerChars';
            logic.errorArgs = { maxLength: maxLength };
            return false;
        }
        return true;
    }

    static validateRequired(logic: TextInputLogic) {
        if (!logic.hasValue || logic.value.trim() == '') {
            logic.errorCode = 'fieldIsRequired';
            return false;
        }
        return true;
    }

    static clearErrorCode(logic: TextInputLogic) {
        logic.errorCode = '';
        return true;
    }
    // Don't validate special chars here since they're different for callers

    // StringExtensions doesn't like it for now
    static isNumber(value: string): boolean {
        // Allow digits, commas, periods only
        // TODO: Support parsing , and . for EU
        return value.match(/^[,0-9]*\.?[0-9]*$/) != null
    }
}
