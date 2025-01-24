import { DataType } from '@mescius/wijmo';

export enum FieldFormatShow {
    Hide = 0,
    Show = 1,
    Default = 2
}

export enum FieldFormatMode {
    None = 0,
    NumberFixedDecimal = 1,
    NumberCurrency = 2,
    NumberPercent = 3,
    NumberVariableDecimal = 4,
    //Date = 5,
    DateTime = 6,
    //Time = 7,
    IndexedListOfTextValues = 8,
    BooleanText = 9,
}

export enum FieldFormatBooleanMode {
    None = "",
    FalseOrTrueText = "T",
    NoOrYesText = "Y",
    ZeroOrOneText = "1",
    BlankOrXText = "X",
}

export enum FieldFormatDateMode {
    None = "",
    DefaultDateAndTime = "D2:T3",
    ISODate = "DI",
    ShortDate = "D3",
    MediumDate = "D2",
    LongDate = "D1",
    FullDate = "D0",
    ISOTime = "TI",
    ShortTime = "T3",
    MediumTime = "T2",
    LongTime = "T1",
    FullTime = "T0",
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
    static dateTimeOptionNames = ["full", "long", "medium", "short" ];

    fieldFormatMode: FieldFormatMode;// | null;
    numberOfDecimals: number;
    useCurrencyNumberOfDecimals: boolean;
    showSeparators: FieldFormatShow;
    showZeros: FieldFormatShow;
    accountingNegative: boolean;
    zeroOverrideText: string | undefined;
    currencyCodeOverride: string | undefined;

    get datetimeFormatText(): string {
        let text = "";
        if (this.fieldFormatMode == FieldFormatMode.DateTime) {
            if ( ! this.dateTimeOptions.dateStyle)
                text += "DI";
            else {
                const index = FieldFormat.dateTimeOptionNames.indexOf(this.dateTimeOptions.dateStyle);
                if (index >= 0)
                    text += "D" + index;
            }

            text += ":";

            if ( ! this.dateTimeOptions.timeStyle)
                text += "TI";
            else {
                const index = FieldFormat.dateTimeOptionNames.indexOf(this.dateTimeOptions.timeStyle);
                if (index >= 0)
                    text += "T" + index;
            }
        }

        return text;
    }

    localeOverride: string | undefined;

    transformOperator: string | undefined;
    transformOperand: string | undefined;

    listOfStringValues: string[];

    formatStringConstructed: string;
    booleanTextMode: FieldFormatBooleanMode;
    dateTimeOptions: { dateStyle: string; timeStyle:  string}; // for Intl

    constructor(formatString: string, dataType: DataType) {
        this.fieldFormatMode = FieldFormatMode.None;

        if (formatString) {
            this.fromFormatString(formatString, dataType);
            this.formatStringConstructed = formatString;
        } else {
            this.numberOfDecimals = 0;
            this.booleanTextMode = FieldFormatBooleanMode.None;
            this.showSeparators = FieldFormatShow.Show;
            this.fieldFormatMode = FieldFormatMode.NumberFixedDecimal;
            if (dataType == DataType.Boolean) {
                this.fieldFormatMode = FieldFormatMode.BooleanText;
                this.booleanTextMode = FieldFormatBooleanMode.NoOrYesText;
            } else if (dataType == DataType.Date) {
                this.fieldFormatMode = FieldFormatMode.DateTime;
                this.dateTimeOptions = { dateStyle: "medium", timeStyle: "short"};
            }

            this.accountingNegative = false;
            this.showZeros = FieldFormatShow.Hide;
            this.zeroOverrideText = " ";
            this.currencyCodeOverride = undefined;
            this.localeOverride = undefined;
            this.transformOperator = undefined;
            this.transformOperand = undefined;
        }
    }

    fromFormatString(formatString: string, dataType: DataType) {
        const length = formatString.length;

        this.fieldFormatMode = FieldFormatMode.NumberFixedDecimal;
        this.numberOfDecimals = 0;
        this.useCurrencyNumberOfDecimals = false;
        this.showSeparators = FieldFormatShow.Show;
        this.showZeros = FieldFormatShow.Hide;
        this.zeroOverrideText = undefined;
        this.currencyCodeOverride = undefined;
        this.localeOverride = undefined;
        this.transformOperator = undefined;
        this.transformOperand = undefined;
        this.booleanTextMode = FieldFormatBooleanMode.NoOrYesText;
        this.dateTimeOptions = {} as { dateStyle: string; timeStyle:  string};

        if (length > 0) {
            if (dataType == DataType.Number) {
                const parts = formatString.split(":");
                for (const part of parts) {
                    if (part.length > 0) {
                        const char = part[0];
                        const rest = part.substring(1);
                        if (char === "C") {
                            this.fieldFormatMode = FieldFormatMode.NumberCurrency;
                            if (rest === "c")
                                this.useCurrencyNumberOfDecimals = true;
                            else
                                this.numberOfDecimals = rest ? parseInt(rest, 10) : 0;
                        } else if (char === "P") {
                            this.fieldFormatMode = FieldFormatMode.NumberPercent;
                            this.numberOfDecimals = rest ? parseInt(rest, 10) : 0;
                        } else if (char === "V") {
                            this.fieldFormatMode = FieldFormatMode.NumberVariableDecimal;
                            this.numberOfDecimals = rest ? parseInt(rest, 10) : 0;
                        } else if (char === "N") {
                            this.fieldFormatMode = FieldFormatMode.NumberFixedDecimal;
                            if (rest === "c")
                                this.useCurrencyNumberOfDecimals = true;
                            else
                                this.numberOfDecimals = rest ? parseInt(rest, 10) : 0;
                        } else if (char === "S") {
                            this.showSeparators = rest === "-" ? FieldFormatShow.Hide : FieldFormatShow.Show;
                        } else if (char === "Z") {
                            this.showZeros = rest === "-" ? FieldFormatShow.Hide : FieldFormatShow.Show;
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
            } else if (dataType == DataType.Boolean) {
                const char = formatString[0];
                const rest = formatString.substring(1);
                if (char === "B") {
                    this.fieldFormatMode = FieldFormatMode.BooleanText;
                    const mode: FieldFormatBooleanMode = rest[0] as FieldFormatBooleanMode;
                    if (mode === FieldFormatBooleanMode.FalseOrTrueText)
                        this.booleanTextMode = FieldFormatBooleanMode.FalseOrTrueText;
                    else if (rest === FieldFormatBooleanMode.NoOrYesText)
                        this.booleanTextMode = FieldFormatBooleanMode.NoOrYesText;
                    else if (rest === FieldFormatBooleanMode.BlankOrXText)
                        this.booleanTextMode = FieldFormatBooleanMode.BlankOrXText; 
                    else if (rest === FieldFormatBooleanMode.ZeroOrOneText)
                        this.booleanTextMode = FieldFormatBooleanMode.ZeroOrOneText;
                }
            } else if (dataType == DataType.Date) {
                this.fieldFormatMode = FieldFormatMode.DateTime;
                const parts = formatString.split(":");
                for (const part of parts) {
                    if (part.length > 0) {
                        if (part == "DI") {
                            delete this.dateTimeOptions.dateStyle;
                        } else if (part == "TI") {
                            delete this.dateTimeOptions.timeStyle;
                        } else if (part[0] == "D") {
                            const index = parseInt(part[1]);
                            if (index >=0 && index < FieldFormat.dateTimeOptionNames.length) {
                                this.dateTimeOptions.dateStyle = FieldFormat.dateTimeOptionNames[index];
                            }
                        } else if (part[0] == "T") {
                            const index = parseInt(part[1]);
                            if (index >=0 && index < FieldFormat.dateTimeOptionNames.length) {
                                this.dateTimeOptions.timeStyle = FieldFormat.dateTimeOptionNames[index];
                            }
                        }
                    }
                }
            }
        }
    }

    toFormatString(): string {
        let formatString = "N" + (this.useCurrencyNumberOfDecimals ? "c" : this.numberOfDecimals.toString());

        if(this.fieldFormatMode === FieldFormatMode.NumberCurrency)
            formatString = "C" + (this.useCurrencyNumberOfDecimals ? "" : this.numberOfDecimals);
        else if (this.fieldFormatMode === FieldFormatMode.NumberPercent)
            formatString = "P" + this.numberOfDecimals;
        else if (this.fieldFormatMode === FieldFormatMode.NumberVariableDecimal)
            formatString = "V" + this.numberOfDecimals;
        else if (this.fieldFormatMode === FieldFormatMode.BooleanText)
            formatString = "B" + this.booleanTextMode;
        else if (this.fieldFormatMode === FieldFormatMode.DateTime)
            formatString = this.datetimeFormatText;

        if (this.localeOverride)
            formatString += ":L" + this.localeOverride;

        if (this.fieldFormatMode === FieldFormatMode.BooleanText)
            return formatString;

        if (this.fieldFormatMode === FieldFormatMode.DateTime)
            return formatString;

        // these are all for number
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

        if (this.zeroOverrideText != undefined)
            formatString += ":z" + this.zeroOverrideText;

        if(this.currencyCodeOverride)
            formatString += ":$" + this.currencyCodeOverride;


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
