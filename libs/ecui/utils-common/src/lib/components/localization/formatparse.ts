import { FieldFormat, FieldFormatShow, FieldFormatMode, FieldFormatBooleanMode, FieldFormatDateMode } from "../field/fieldformat"
import { FieldValueGetter } from "../field/fieldinfo"

// TODO: use intl
import { Globalize } from "@grapecity/wijmo";
import { Translation, TranslocoService } from "@ngneat/transloco";
import { DataType } from "../field/datatype";
import { LocaleId } from "./LocalizationManager";
import { FieldUtils } from "../field/field-utils";
//import { LocaleId } from "@hcworkspace/ecui/utils-common";

//import { Logger } from "../../../common/logging/Logger"
//import { TwineException } from '../services/TwineException'

// formatting and locale
// Support for number formatting beyond what is typically offered.  We are using Intl rather than a common method
// of relying on the browser language setting.  Using the browser's language setting is handy for some things but it is not
// up to the task of allow a customer to work in formats and currencies relative to the project rather than their browser

// tslint:disable: member-ordering

export class FormatParse {

    private static instance: FormatParse | null = null;
    private _locale: string;
    private _browserSupportsIntlNumberFormat: boolean;
    private _browserSupportsIntlDateFormat: boolean;
    // TODO: Should probably make this Map<Key, Value> instances.
    private _currencies: object;
    private _numberFormats: object; // this is a cache of Intl opaque objects
    private _fieldFormats: object;
    private _booleanTextFallback =  { locale: "", trueText: "True", falseText: "False", yesText: "Yes", noText: "No" };
    private _booleanText = this._booleanTextFallback;
    private _booleanTextMap = [
        this._booleanTextFallback
    ];

    constructor() {
        this._currencies = {};
        this._numberFormats = {};
        this._fieldFormats = {};
        this._browserSupportsIntlNumberFormat = false;
        this._browserSupportsIntlDateFormat = false;

        if (Intl && typeof (Intl) === "object") {
            this._browserSupportsIntlNumberFormat = Intl["NumberFormat"] != undefined;
            this._browserSupportsIntlDateFormat = Intl["DateTimeFormat"] != undefined;
        }
    }

    static setLocale(locale: string) {
        const localeFormats =  FormatParse.getInstance();

        localeFormats._locale = locale;

        let booleanText = localeFormats._booleanTextMap.firstOrDefault(btm => btm.locale == locale);
        if ( ! booleanText)
            booleanText = localeFormats._booleanTextFallback;

         localeFormats._booleanText = booleanText;
    }

    static getLocale(): string {
      return FormatParse.getInstance()._locale;
    }

    static translationLoaded(translation: TranslocoService) {
        const localeFormats =  FormatParse.getInstance()
        const locale = translation.getActiveLang();
        const translationForLocale = translation.getTranslation(locale);
        
        const entry = { locale: locale, trueText: translationForLocale["true"], falseText: translationForLocale["false"], yesText: translationForLocale["yes"], noText: translationForLocale["no"] };
        const match = localeFormats._booleanTextMap.firstOrDefault(e => e.locale === locale);
        if (match)
            localeFormats._booleanTextMap.remove(match);

        localeFormats._booleanTextMap.push(entry);
        localeFormats._booleanText = entry;
    }    


    // we do care about the browser locale, bet we have to be prepared to override it if necessary
    static getInstance() {
        // tslint:disable triple-equals
        if (FormatParse.instance == undefined) {
            FormatParse.instance = new FormatParse();

            let language = "en-US";
            if (typeof navigator != "undefined") {
                if (typeof navigator["languages"] != "undefined" && Array.isArray(navigator["languages"]) && navigator["languages"].length > 0)
                    language = navigator["languages"][0];
                else if (typeof navigator.language != "undefined")
                    language = navigator.language;
                else if (typeof navigator["userLanguage"] != "undefined")
                    language = navigator["userLanguage"];
            }

            FormatParse.instance._locale = language;

            FormatParse.instance.setupLocaleCurrencies();
        }

        return FormatParse.instance;
    }

    currencyCodeFromLocale(locale: string) {
        const localeFormats = this;//LocaleFormats.getInstance();
        let code = localeFormats._currencies[locale];

        // tslint:disable-next-line: triple-equals
        if (code == undefined)
            code = "USD"; // fallback TODO: what shall be our real plan here?

        return code;
    }

    setupLocaleCurrencies() {

        const map = [ // TODO: this needs to be extended and live in the db
            { locale: "de-DE", code: "EUR" },
            { locale: "de-AT", code: "EUR" },
            { locale: "de-CH", code: "CHF" },
            { locale: "en-US", code: "USD" },
            { locale: "en-GB", code: "GBP" },
            { locale: "es-ES", code: "EUR" },
            { locale: "fr-FR", code: "EUR" },
            { locale: "fr-CA", code: "CAD" },
            { locale: "fr-CH", code: "CHF" },
            { locale: "it-IT", code: "EUR" },
            { locale: "ja-JA", code: "JPY" },
        ];

        for (const item of map) {
            this._currencies[item.locale] = item.code;
        }

        // fallback for locales that are just the first part - this makes sense only for certain locales
        for (const item of map) {
            const parts = item.locale.split("-");
            if (parts.length > 0) {
                const short = parts[0];
                // tslint:disable-next-line: triple-equals
                if (this._currencies[short] == undefined) {
                    this._currencies[short] = item.code;
                }
            }
        }
    }

    private getIntlNumberFormat(fieldFormat: FieldFormat, locale: string): Intl.NumberFormat | null {
        let key = fieldFormat.formatStringConstructed ? fieldFormat.formatStringConstructed : fieldFormat.toFormatString();
        if (locale)
          key += "_" + locale;
        let numberFormat: Intl.NumberFormat | null = this._numberFormats[key];
        // tslint:disable-next-line: triple-equals
        if (numberFormat == undefined) {
            numberFormat = this.createIntlNumberFormat(fieldFormat);
        }

        return numberFormat;
    }

    // intl maintains it's own opaque objects for doing formatting, so
    // we create them from our FieldFormat class and cache them
    private createIntlNumberFormat(fieldFormat: FieldFormat): Intl.NumberFormat | null {
        let digits = fieldFormat.numberOfDecimals;
        const groupSep = fieldFormat.showSeparators === FieldFormatShow.Show;
        let intlNumberFormat: Intl.NumberFormat| null = null;
        let locale = this._locale;

        if (fieldFormat.localeOverride)
            locale = fieldFormat.localeOverride;

        switch (fieldFormat.fieldFormatMode) {
            case FieldFormatMode.NumberCurrency:
                let currencyCode: string;
                let currencySign = fieldFormat.accountingNegative ? "accounting" as const : "standard" as const;
                if (fieldFormat.currencyCodeOverride)
                    currencyCode = fieldFormat.currencyCodeOverride;
                else
                    currencyCode = this.currencyCodeFromLocale(locale);

                if (fieldFormat.useCurrencyNumberOfDecimals)
                    digits = 2; // TODO: need to figure out what this is in rare cases, using 2 will cover most currencies

                // for some reason 'currencyDisplay: "symbol"' is not allowed.  However, "symbol" is the default setting, so we will just remove the entry 
                //intlNumberFormat = new Intl.NumberFormat(locale, { useGrouping: groupSep, minimumFractionDigits: digits, maximumFractionDigits: digits, style: "currency", currency: currencyCode, currencySign: currencySign, currencyDisplay: "symbol" });
                intlNumberFormat = new Intl.NumberFormat(locale, { useGrouping: groupSep, minimumFractionDigits: digits, maximumFractionDigits: digits, style: "currency", currency: currencyCode, currencySign: currencySign });
                break;

            case FieldFormatMode.NumberFixedDecimal:
                if (fieldFormat.useCurrencyNumberOfDecimals)
                    digits = 2; // TODO: need to figure out what this is in rare cases, using 2 will cover most currencies

                intlNumberFormat = new Intl.NumberFormat(locale, { useGrouping: groupSep, minimumFractionDigits: digits, maximumFractionDigits: digits });
                break;

            case FieldFormatMode.NumberVariableDecimal:
                intlNumberFormat = new Intl.NumberFormat(locale, { useGrouping: groupSep, minimumFractionDigits: 0, maximumFractionDigits: digits });
                break;

            case FieldFormatMode.NumberPercent: // TODO
                intlNumberFormat = new Intl.NumberFormat(locale, { useGrouping: false, minimumFractionDigits: digits, maximumFractionDigits: digits });
                break;
        }

        let key = fieldFormat.formatStringConstructed ? fieldFormat.formatStringConstructed : fieldFormat.toFormatString();
        if (locale)
          key += "_" + locale;

        this._numberFormats[key] = intlNumberFormat;

        return intlNumberFormat;
    }

    //commentted below function since it is not in use. Please Uncomment when required and cover unit test as well
    // private getFormattedNumberTextIntl(value: number, fieldFormat: FieldFormat): string {
    //     let numberFormat: Intl.NumberFormat | null = null;
    //     let result: string;

    //     if (fieldFormat.fieldFormatMode === FieldFormatMode.IndexedListOfTextValues) {
    //         if (fieldFormat.listOfStringValues == undefined)
    //         {
    //         // TODO
    //         }

    //         result = "";
    //         if (fieldFormat.listOfStringValues && fieldFormat.listOfStringValues.constructor == Array) {
    //             const length: number = fieldFormat.listOfStringValues.length;
    //             const valueNumber: number = value ? value : 0;
    //             const integer = parseInt(valueNumber.toString(), 10);
    //             if (integer < length) {
    //                 result = fieldFormat.listOfStringValues[integer];
    //             }
    //         }

    //         return result;
    //     }

    //     if (this._browserSupportsIntlNumberFormat)
    //         numberFormat = this.getIntlNumberFormat(fieldFormat);

    //     if (numberFormat && numberFormat.format)
    //         result = numberFormat.format(value);
    //     else {
    //         // TODO log this?
    //         result = value.toString(); // this should never happen
    //     }

    //     return result;
    // }


    static getFormattedValueText(value: number | boolean | string | Date, formatString: string, valueRec?: object, valueGetter?: FieldValueGetter): string {

      if (typeof value === "number")
        return FormatParse.getFormattedNumberText(value, formatString, valueRec, valueGetter);

      if (typeof value === "boolean")
        return FormatParse.getFormattedBooleanText(value, formatString, valueRec, valueGetter);

      if (value instanceof Date)
        return FormatParse.getFormattedDateText(value, formatString);

      return value;
    }

    // tslint:disable:member-ordering

    static getFormattedNumberText(value: number, formatString: string, valueRec?: object, valueGetter?: FieldValueGetter): string {
        const localeFormats = FormatParse.getInstance();
        let result = "";
        let fieldFormat: FieldFormat;
        let numberFormat: Intl.NumberFormat | null = null;

        if (isNaN(value)) {
            return "-----";
        }

        // tslint:disable-next-line: triple-equals
        if (value == undefined) {
            value = 0;
        }

        // fallback for no format string
        if (!formatString)
             formatString = "V8:S-:Z-"; //variable length, up to 8 decimals, hide separators, hide zero

        try {
            // get a cached version of the converted formatString
            fieldFormat = localeFormats._fieldFormats["Number." + formatString];
            // create and cached one if it did not exist
            // tslint:disable-next-line: triple-equals
            if (fieldFormat == undefined) {
                fieldFormat = new FieldFormat(formatString, DataType.Number);
                localeFormats._fieldFormats["Number." + formatString] = fieldFormat;
            }

            // if (valueRec && fieldFormat.transformOperator)
            //     value = FieldFormat.transformValue(value, fieldFormat.transformOperator, fieldFormat.transformOperand, false, valueRec, valueGetter);

            // zero values can get special treatment
            if (value === 0) {
                // tslint:disable-next-line: triple-equals
                if (fieldFormat.showZeros == FieldFormatShow.Hide)
                    return "";

                // tslint:disable-next-line: triple-equals
                if (fieldFormat.zeroOverrideText != undefined)
                    return fieldFormat.zeroOverrideText;
            }

            if (localeFormats._browserSupportsIntlNumberFormat)
                numberFormat = localeFormats.getIntlNumberFormat(fieldFormat, localeFormats._locale);

            if (numberFormat !== undefined && numberFormat.format !== undefined) {
                result = numberFormat.format(value);
            }
            // Commented out for coverage        
            /*else {
                // well, we really hope we are not supporing browsers that don't have intl support, but...'
                // TODO log this?
                result = FormatParse.getFormattedNumberText(value, ''); // this should never happen
            }*/
        }
        catch (error) {
            //TwineException.logException(error);
        }

        // catch odd case
        if (result === "-0") {
            result = "0";
        }

        if (formatString.startsWith("P"))
          result += " %"; // TODO: LOC does this depned on locale?

        return result;
    }

    static getFormattedDateText(value: Date | string, formatString: string, locale?: string): string {
        const localeFormats = FormatParse.getInstance();
        let result = "";
        let fieldFormat: FieldFormat;

        // tslint:disable-next-line: triple-equals
        if (value == undefined) // "==" also checks for null
            return result;

        if ( ! locale)
            locale = localeFormats._locale;

        if (typeof value === "string") {
            if (value === "") {
                return result;
            }
            value = new Date(value);
        }

        // fallback for no format string
        if (!formatString)
             formatString = "D2:T3"; 

        try {
            // get a cached version of the converted formatString
            fieldFormat = localeFormats._fieldFormats["Date." + formatString];
            // create and cached one if it did not exist
            // tslint:disable-next-line: triple-equals
            if (fieldFormat == undefined) { // "==" also checks for null
                fieldFormat = new FieldFormat(formatString, DataType.Date);
                localeFormats._fieldFormats["Date." + formatString] = fieldFormat;
            }

            if (localeFormats._browserSupportsIntlDateFormat) {
                if ( ! fieldFormat.dateTimeOptions.dateStyle && ! fieldFormat.dateTimeOptions.timeStyle) {
                    result = value.toISOString();
                } else {
                    result = Intl.DateTimeFormat(locale, fieldFormat.dateTimeOptions as Intl.DateTimeFormatOptions).format(value);
                }
            } 
            /* Commented out for coverage
            else {
                result = value.toString();// TODO
            }*/
        } catch {
            // Ditto
            //console.log("Intl.DateTimeFormat failes")
        }
        
        return result;
    }

    static getFormattedBooleanText(value: boolean, formatString: string, valueRec?: object, valueGetter?: FieldValueGetter): string {
        const localeFormats = FormatParse.getInstance();
        let resultText = FormatParse.getNoText();
        let fieldFormat: FieldFormat;

        fieldFormat = localeFormats._fieldFormats["Boolean." + formatString];
        // create and cached one if it did not exist
        // tslint:disable-next-line: triple-equals
        if (fieldFormat == undefined) {
            fieldFormat = new FieldFormat(formatString, DataType.Boolean);
            localeFormats._fieldFormats["Boolean." + formatString] = fieldFormat;
        }

        // if (valueRec && fieldFormat.transformOperator)
        //     value = FieldFormat.transformValue(value, fieldFormat.transformOperator, fieldFormat.transformOperand, false, valueRec, valueGetter);

        if (value)
            resultText = FormatParse.getYesText();

        if (fieldFormat.fieldFormatMode === FieldFormatMode.BooleanText) {
            let entry = localeFormats._booleanText;
            if (fieldFormat.localeOverride) {
                const localeEntryEntry = localeFormats._booleanTextMap.firstOrDefault(btm => btm.locale === fieldFormat.localeOverride);

                if (localeEntryEntry)
                    entry = localeEntryEntry;
            }

            if (fieldFormat.booleanTextMode === FieldFormatBooleanMode.FalseOrTrueText)
                resultText = value ? entry.trueText : entry.falseText;
            else if (fieldFormat.booleanTextMode === FieldFormatBooleanMode.NoOrYesText)
                resultText = value ? entry.yesText : entry.noText;
            else if (fieldFormat.booleanTextMode === FieldFormatBooleanMode.BlankOrXText)
                resultText = value ? "X" : " ";
            else if (fieldFormat.booleanTextMode === FieldFormatBooleanMode.ZeroOrOneText)
                resultText = value ? "1" : "0";
        }

        return resultText;
    }

    static getTrueText(): string {
        const localeFormats = FormatParse.getInstance();
        return localeFormats._booleanText.trueText;
    }

    static getFalseText(): string {
        const localeFormats = FormatParse.getInstance();
        return localeFormats._booleanText.falseText;
    }

    static getYesText(): string {
        const localeFormats = FormatParse.getInstance();
        return localeFormats._booleanText.yesText;
    }

    static getNoText(): string {
        const localeFormats = FormatParse.getInstance();
        return localeFormats._booleanText.noText;
    }

    static getDecimalPointCharacterFromFormat(format: string): string {
        const fieldFormat = new FieldFormat(format, DataType.Number);

        // transform the columns format string to one we can work with
        fieldFormat.fieldFormatMode = FieldFormatMode.NumberFixedDecimal;
        fieldFormat.numberOfDecimals = 1;

        format = fieldFormat.toFormatString();

        const onePointOne = FormatParse.getFormattedNumberText(1.1, format);
        const decimalPointCharacter = onePointOne.substr(1, 1);

        return decimalPointCharacter;
    }

    static getThousandsSepartorFromFormat(format: string): string {
        const fieldFormat = new FieldFormat(format, DataType.Number);

        // transform the columns format string to one we can work with
        fieldFormat.fieldFormatMode = FieldFormatMode.NumberFixedDecimal;
        fieldFormat.numberOfDecimals = 0;
        fieldFormat.showSeparators = FieldFormatShow.Show;

        format = fieldFormat.toFormatString();

        const ones = FormatParse.getFormattedNumberText(11111111, format);
        ones.trim();
        let separatorCharacter = "";
        for (let ix = 0; ix < ones.length; ix++) {
            const char = ones[ix];
            if (char !== "1") {
                separatorCharacter = char;
                break;
            }
        }

        return separatorCharacter;
    }

    static parseFloat(valueText: string): number {
        return FormatParse.parseFloatFromFormat(valueText, "N");
    }

    static parseFloatFromFormat(valueText: string, format: string, returnNanOnBadInput = true): number {
        const fieldFormat = new FieldFormat(format, DataType.Number);
        const localeFormats = FormatParse.getInstance();

        const locale = localeFormats._locale;
        if ( ! fieldFormat.localeOverride) {
            fieldFormat.localeOverride = locale;
        }

        format = fieldFormat.toFormatString();

        let value = 0;
        if (valueText) {
            const decimalPointCharacter = FormatParse.getDecimalPointCharacterFromFormat(format);
            const seperatorCharacter = FormatParse.getThousandsSepartorFromFormat(format);
            let cleanedUpFloatText = "";

            valueText = valueText.trim();

            let firstChar = valueText.substr(0, 1);
            const lastChar = valueText.substr(valueText.length - 1, 1);

            // deal with negatives as number in parenthesese or brackets
            if ((firstChar === "(" && lastChar === ")") || (firstChar === "[" && lastChar === "]")) {
                valueText = valueText.substr(1, valueText.length - 2);
                valueText = "-" + valueText;
            }

            firstChar = valueText.substr(0, 1);
            if (firstChar === "-") {
                cleanedUpFloatText += "-";
                valueText = valueText.substring(1);
            }

            let decimalPointCharacterFound = false;
            for (let ix = 0; ix < valueText.length; ++ix) {
                const char = valueText[ix];
                if (char >= "0" && char <= "9") {
                    cleanedUpFloatText += char;
                } else if (char === decimalPointCharacter) {
                    if ( !  decimalPointCharacterFound)
                        cleanedUpFloatText += ".";
                    else if (returnNanOnBadInput)
                        return NaN;
                    decimalPointCharacterFound = true;
                } else if (char === seperatorCharacter) {
                     // remove any separators
                } else if (char === " ") {
                    // ignore arbitray spaces in a number
                } else if (returnNanOnBadInput) {
                    return NaN;
                }

            }

            value = parseFloat(cleanedUpFloatText);
        }

        return value;
    }

    static parseIntegerFromFormat(valueText: string, format: string, returnNanOnBadInput = false): number {
        const fieldFormat = new FieldFormat(format, DataType.Number);
        const localeFormats = FormatParse.getInstance();

        const locale = localeFormats._locale;
        if ( ! fieldFormat.localeOverride) {
            fieldFormat.localeOverride = locale;
        }

        format = fieldFormat.toFormatString();

        let value = 0;
        if (valueText) {
            const seperatorCharacter = FormatParse.getThousandsSepartorFromFormat(format);
            let cleanedUpIntegerText = "";

            valueText = valueText.trim();

            let firstChar = valueText.substr(0, 1);
            const lastChar = valueText.substr(valueText.length - 1, 1);

            // deal with negatives as number in parenthesese or brackets
            if ((firstChar === "(" && lastChar === ")") || (firstChar === "[" && lastChar === "]")) {
                valueText = valueText.substr(1, valueText.length - 2);
                valueText = "-" + valueText;
            }

            firstChar = valueText.substr(0, 1);
            if (firstChar === "-") {
                cleanedUpIntegerText += "-";
                valueText = valueText.substring(1);
            }

            for (let ix = 0; ix < valueText.length; ++ix) {
                const char = valueText[ix];
                if (char >= "0" && char <= "9") {
                    cleanedUpIntegerText += char;
                } else if (char === seperatorCharacter) {
                    // ignore arbitrary separators in a number
                } else if (char === " ") {
                    // ignore arbitrary spaces in a number
                } else if (returnNanOnBadInput) {
                    return NaN;
                }

            }

            value = parseFloat(cleanedUpIntegerText);
        }

        return value;
    }

    static parseDate(valueText: string, format: string): Date {
        const value = new Date(Date.parse(valueText));//Globalize.parseDate(valueText, format); // TODO make this smarter
        return value;
    }

    static parseBoolean(valueText: string, format: string): boolean {
        let value = false;
        // TODO: Localize?
        const lower = valueText.toLowerCase(); 
        if (lower == "true" || lower == "1" ||  lower == "x")
          value = true;

        return value;
    }
  }
