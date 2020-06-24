import { FieldValueGetter } from '../field/FieldInfo'
import { FieldUtils } from '../field/FieldUtils'
import { FieldPath } from '../field/FieldPath'

export enum FieldFormatShow {
    Hide = 0,
    Show = 1,
    Default = 2
}

export enum FieldFormatMode {
    NumberFixedDecimal = 0,
    NumberCurrency = 1,
    NumberPercent = 2,
    NumberVariableDecimal = 3,
    Date = 4,
    DateTime = 5,
    Time = 6,
    IndexedListOfTextValues = 7
}

// This is a represenation of formatting string like "N0" or "C2", but considerably
// extended.  We won't use all capabilities immediately, but it will allow us in the future 
// to do things like format currencies based on the estimate's "base currency" rather than
// the currency associated with the browser's locale.
// Right now we are storing formats in the wijmo grid columns "format" field (which is 
// a string, typically) but wijmo never does any formatting for us (we are using a pipe
// to a formatting routine) and at a certain point we convert those strings to a FieldFormat
// so they are easier to work with.  The formatting routines maintain a cache of
// FieldFormats looked up by format string.  This also enables us to "merge" formats, so
// if a user is using an alternate currency on a cell, the cell can blend the column format rules
// with special rules for that currency
//
export class FieldFormat {
    fieldFormatMode: FieldFormatMode;// | null;
    numberOfDecimals: number;
    showSeparators: FieldFormatShow;
    showZeros: FieldFormatShow;
    zeroOverrideText: string | null;
    currencyCodeOverride: string | null;

    hour12: boolean;
    useISODateTime: boolean;

    localeOverride: string | null;

    transformOperator: string | null;
    transformOperand: string | null;

    listOfStringValues: string[];

    formatStringConstructed: string;

    constructor(formatString?: string) {
        if (formatString) {
            this.fromFormatString(formatString);
            this.formatStringConstructed = formatString;
        } else {
            this.numberOfDecimals = 0;
            this.showSeparators = FieldFormatShow.Show;
            this.fieldFormatMode = FieldFormatMode.NumberFixedDecimal;
            this.showZeros = FieldFormatShow.Hide;
            this.zeroOverrideText = " ";
            this.currencyCodeOverride = null;
            this.localeOverride = null;
            this.transformOperator = null;
            this.transformOperand = null;
        }
    }

    fromFormatString(formatString: string) {
        const length = formatString.length;

        this.fieldFormatMode = FieldFormatMode.NumberFixedDecimal;
        this.numberOfDecimals = 0;
        this.showSeparators = FieldFormatShow.Show;
        this.showZeros = FieldFormatShow.Hide;
        this.zeroOverrideText = null;
        this.currencyCodeOverride = null;
        this.localeOverride = null;
        this.transformOperator = null;
        this.transformOperand = null;

        if (length > 0) {
            let parts = formatString.split(":");
            for (let part of parts) {
                if (part.length > 0) {
                    let char = part[0];
                    let rest = part.substr(1);
                    if (char === "C") {
                        this.fieldFormatMode = FieldFormatMode.NumberCurrency;
                        this.numberOfDecimals = rest ? parseInt(rest, 10) : 2;
                    }
                    else if (char === "P") {
                        this.fieldFormatMode = FieldFormatMode.NumberPercent;
                        this.numberOfDecimals = rest ? parseInt(rest, 10) : 0;
                    }
                    else if (char === "V") {
                        this.fieldFormatMode = FieldFormatMode.NumberVariableDecimal;
                        this.numberOfDecimals = rest ? parseInt(rest, 10) : 0;
                    }
                    else if (char === "N") {
                        this.fieldFormatMode = FieldFormatMode.NumberFixedDecimal;
                        this.numberOfDecimals = rest ? parseInt(rest, 10) : 0;
                    } else if (char === "S") {
                        this.showSeparators = rest == "-" ? FieldFormatShow.Hide : FieldFormatShow.Show;
                    } else if (char === "Z") {
                        this.showZeros = rest == "-" ? FieldFormatShow.Hide : FieldFormatShow.Show;
                    } else if (char === "z") {
                        this.zeroOverrideText = rest;
                    } else if (char === "$") {
                        this.currencyCodeOverride = rest;
                    } else if (char === "L") {
                        this.localeOverride = rest;
                    // } else if (char === "T") {
                    //     if (rest.length > 0) {
                    //         this.transformOperator = rest[0];
                    //         if (rest.length > 1)
                    //             this.transformOperand = rest.substr(1);
                    //     }
                    }
                }
            }
        }
    }

    toFormatString(): string {
        let formatString = "N" + this.numberOfDecimals;

        if(this.fieldFormatMode === FieldFormatMode.NumberCurrency)
            formatString = "C" + this.numberOfDecimals;
        else if (this.fieldFormatMode === FieldFormatMode.NumberPercent)
            formatString = "P" + this.numberOfDecimals;
        else if (this.fieldFormatMode === FieldFormatMode.NumberVariableDecimal)
            formatString = "V" + this.numberOfDecimals;

        let show = false;
        let plusminus: string;
        show = (this.showSeparators !== FieldFormatShow.Hide);// TODO || (this.showSeparators === FieldFormatShow.Default && Preferences.Formats.Number.showSeparators);
        formatString += ":S";
        plusminus = (show ? "+" : "-");
        formatString += plusminus;

        show = (this.showZeros === FieldFormatShow.Show);// TODO || (this.showSeparators === FieldFormatShow.Default && Preferences.Formats.Number.showSeparators);
        formatString += ":Z";
        plusminus = (show ? "+" : "-");
        formatString += plusminus;

        if (this.zeroOverrideText != null)
            formatString += ":z" + this.zeroOverrideText;

        if(this.currencyCodeOverride)
            formatString += ":$" + this.currencyCodeOverride;

        if (this.localeOverride)
            formatString += ":L" + this.localeOverride;

        if (this.transformOperator) {
            // formatString += ":T";
            // formatString += this.transformOperator;
            // if (this.transformOperand)
            //     formatString += this.transformOperand;
        }

        return formatString;
    }

    // // this ia a replacement idea of the way WinEst has a variety of fields to show the same data in a differnet way, like inverted, or divided by the the mix quantity
    // static transformValue(value: any, transformOperator: string, transformOperand: string | null, reverse: boolean = false, valueRec?: object, valueGetter?: FieldValueGetter): any {
    //     let operand: any;
    //     if (transformOperand && valueRec) {
    //         if (valueGetter && valueGetter.getFieldValue)
    //             operand = valueGetter.getFieldValue(valueRec, transformOperand);
    //         else
    //             operand = FieldPath.getValueFromPropertyPath(valueRec, transformOperand);
    //     }

    //     if (typeof value === "number") {
    //         let newValue = 0;
    //         if (operand == undefined)
    //             operand = 0;

    //         if (transformOperator === (reverse ? "/" : "*")) {
    //             newValue = value * operand;
    //             return newValue;
    //         } else if (transformOperator === (reverse ? "*" : "/")) {
    //             newValue = value / (operand ? operand : 1);
    //             return newValue;
    //         } else if (transformOperator === (reverse ? "-" : "+")) {
    //             newValue = value + operand;
    //             return newValue;
    //         } else if (transformOperator === (reverse ? "+" : "-")) {
    //             newValue = value - operand;
    //             return newValue;
    //         } else if (transformOperator === "!") {
    //             if (value != 0)
    //                 newValue = 1 / value;
    //             return newValue;
    //         }
    //     } else if (typeof value === "boolean") {
    //         let newValue = false;
    //         if (operand == undefined)
    //             operand = false;

    //         if (transformOperator == "!") {
    //             newValue = !value;
    //             return newValue;
    //         } else if (transformOperator === (reverse ? "||" : "&&")) {
    //             newValue = value && operand;
    //             return newValue;
    //         } else if (transformOperator === (reverse ? "&&" : "||")) {
    //             newValue = value || operand;
    //             return newValue;
    //         }
    //     }

    //     return value;
    // }
}
