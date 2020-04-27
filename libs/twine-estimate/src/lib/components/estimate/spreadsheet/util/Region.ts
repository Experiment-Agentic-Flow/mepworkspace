import { FieldFormat, FieldFormatShow, FieldFormatMode } from "./FieldFormat"
import { FieldValueGetter } from "../field/FieldInfo"

// TODO: use intl
import { Globalize } from "@grapecity/wijmo";

//import { Logger } from "../../../common/logging/Logger"
import { TwineException } from '../services/TwineException'

// formatting and locale
// Support for number formatting beyond what is typically offered.  We are using Intl rather than a common method
// of relying on the browser language setting.  Using the browser's language setting is handy for some things but it is not
// up to the task of allow a customer to work in formats and currencies relative to the project rather than their browser

export class LocaleFormats {

    private static instance: LocaleFormats | null = null;
    private _locale: string;
    private _browserSupportsIntlNumberFormat: boolean;
    private _browserSupportsIntlDateFormat: boolean;
    // TODO: Should probably make this Map<Key, Value> instances.
    private _currencies: object;
    private _numberFormats: object; // this is a cache of Intl opaque objects
    private _fieldFormats: object;

    constructor() {
        this._currencies = {};
        this._numberFormats = {};
        this._fieldFormats = {};
        this._browserSupportsIntlNumberFormat = false;
        this._browserSupportsIntlDateFormat = false;

        if (Intl && typeof (Intl) === "object" && Intl["NumberFormat"]) {
            this._browserSupportsIntlNumberFormat = true;
        }
    }

    // we do care about the browser locale, bet we have to be prepared to override it if necessary
    static getInstance() {
        if (LocaleFormats.instance == undefined) {
            LocaleFormats.instance = new LocaleFormats();

            let language = "en-US";
            if (typeof navigator != "undefined") {
                if (typeof navigator["languages"] != "undefined" && Array.isArray(navigator["languages"]) && navigator["languages"].length > 0)
                    language = navigator["languages"][0];
                else if (typeof navigator.language != "undefined")
                    language = navigator.language;
                else if (typeof navigator["userLanguage"] != "undefined")
                    language = navigator["userLanguage"];
            }

             LocaleFormats.instance._locale = language;

             LocaleFormats.instance.setupLocaleCurrencies();
        }

        return LocaleFormats.instance;
    }

    currencyCodeFromLocale(locale: string) {
        const localeFormats = this;//LocaleFormats.getInstance();
        let code = localeFormats._currencies[locale];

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

        for (let item of map) {
            this._currencies[item.locale] = item.code;
        }

        // fallback for locales that are just the first part - this makes sense only for certain locales
        for (let item of map) {
            let parts = item.locale.split("-");
            if (parts.length > 0) {
                let short = parts[0];
                if (this._currencies[short] == undefined) {
                    this._currencies[short] = item.code;
                }
            }
        }
    }

    private getIntlNumberFormat(fieldFormat: FieldFormat): Intl.NumberFormat | null {
        const key = fieldFormat.formatStringConstructed ? fieldFormat.formatStringConstructed : fieldFormat.toFormatString();
        let numberFormat: Intl.NumberFormat | null = this._numberFormats[key];
        if (numberFormat == undefined) {
            numberFormat = this.createIntlNumberFormat(fieldFormat);
        }

        return numberFormat;
    }

    // intl maintains it's own opaque objects for doing formatting, so
    // we create them from our FieldFormat class and cache them
    private createIntlNumberFormat(fieldFormat: FieldFormat): Intl.NumberFormat | null {
        const key = fieldFormat.formatStringConstructed ? fieldFormat.formatStringConstructed : fieldFormat.toFormatString();
        const digits = fieldFormat.numberOfDecimals;
        const groupSep = fieldFormat.showSeparators === FieldFormatShow.Show;
        let intlNumberFormat: Intl.NumberFormat| null = null;
        let locale = this._locale;

        if (fieldFormat.localeOverride)
            locale = fieldFormat.localeOverride;

        switch (fieldFormat.fieldFormatMode) {
            case FieldFormatMode.NumberCurrency:
                let currencyCode: string;

                if (fieldFormat.currencyCodeOverride)
                    currencyCode = fieldFormat.currencyCodeOverride;
                else
                    currencyCode = this.currencyCodeFromLocale(locale);

                intlNumberFormat = new Intl.NumberFormat(locale, { useGrouping: groupSep, minimumFractionDigits: digits, maximumFractionDigits: digits, style: "currency", currency: currencyCode, currencyDisplay: "symbol" });
                break;

            case FieldFormatMode.NumberFixedDecimal:
                intlNumberFormat = new Intl.NumberFormat(locale, { useGrouping: groupSep, minimumFractionDigits: digits, maximumFractionDigits: digits });
                break;

            case FieldFormatMode.NumberVariableDecimal:
                intlNumberFormat = new Intl.NumberFormat(locale, { useGrouping: groupSep, minimumFractionDigits: 0, maximumFractionDigits: digits });
                break;

            case FieldFormatMode.NumberPercent: // TODO
                intlNumberFormat = new Intl.NumberFormat(locale, { useGrouping: false, minimumFractionDigits: digits, maximumFractionDigits: digits });
                break;
        }

        this._numberFormats[key] = intlNumberFormat;

        return intlNumberFormat;
    }


    private getFormattedNumberTextIntl(value: number, fieldFormat: FieldFormat): string {
        let numberFormat: Intl.NumberFormat | null = null;
        let result: string;

        if (fieldFormat.fieldFormatMode === FieldFormatMode.IndexedListOfTextValues) {
            if (fieldFormat.listOfStringValues == undefined)
            {
            // TODO
            }

            result = "";
            if (fieldFormat.listOfStringValues && fieldFormat.listOfStringValues.constructor == Array) {
                const length: number = fieldFormat.listOfStringValues.length;
                const valueNumber: number = value ? value : 0;
                const integer = parseInt(valueNumber.toString(), 10);
                if (integer < length) {
                    result = fieldFormat.listOfStringValues[integer];
                }
            }

            return result;
        }

        if (this._browserSupportsIntlNumberFormat)
            numberFormat = this.getIntlNumberFormat(fieldFormat);

        if (numberFormat && numberFormat.format)
            result = numberFormat.format(value);
        else {
            // TODO log this? 
            result = value.toString(); // this should never happen
        }

        return result;
    }

    static getFormattedNumberText(value: number, formatString: string, valueRec?: object, valueGetter?: FieldValueGetter): string {
        const localeFormats = LocaleFormats.getInstance();
        let result: string = "";
        let fieldFormat: FieldFormat;
        let numberFormat: Intl.NumberFormat | null = null;

        if (value == undefined)
            value = 0;

        // fallback for no format string
        if ( ! formatString)
            return value.toString()

        try {
            // get a cached version of the converted formatString 
            fieldFormat = localeFormats._fieldFormats[formatString];
            // create and cached one if it did not exist
            if (fieldFormat == undefined) {
                fieldFormat = new FieldFormat(formatString);
                localeFormats._fieldFormats[formatString] = fieldFormat;
            }

            // if (valueRec && fieldFormat.transformOperator)
            //     value = FieldFormat.transformValue(value, fieldFormat.transformOperator, fieldFormat.transformOperand, false, valueRec, valueGetter);

            // zero values can get special treatment
            if (value === 0) {
                if (fieldFormat.showZeros == FieldFormatShow.Hide)
                    return "";

                if (fieldFormat.zeroOverrideText != undefined)
                    return fieldFormat.zeroOverrideText;
            }

            if (localeFormats._browserSupportsIntlNumberFormat)
                numberFormat = localeFormats.getIntlNumberFormat(fieldFormat);

            if (numberFormat != undefined && numberFormat.format != undefined)
                result = numberFormat.format(value);
            else {
                // well, we really hope we are not supporing browsers that don't have intl support, but...'
                // TODO log this? 
                result = value.toString(); // this should never happen
            }
        }
        catch (error) {
            TwineException.logException(error);
        }

        return result;
    }

    static getFormattedDateText(value: Date, formatString: string): string {
        const localeFormats = LocaleFormats.getInstance();
        let result: string = "";

        if (value)
            result = value.toString();// TODO

        return result;
    }

    static getFormattedBooleanText(value: boolean, formatString: string, valueRec?: object, valueGetter?: FieldValueGetter): string {
        const localeFormats = LocaleFormats.getInstance();
        let result: string = "false";  // TODO nomenclature
        let fieldFormat: FieldFormat;

        fieldFormat = localeFormats._fieldFormats[formatString];
        // create and cached one if it did not exist
        if (fieldFormat == undefined) {
            fieldFormat = new FieldFormat(formatString);
            localeFormats._fieldFormats[formatString] = fieldFormat;
        }

        // if (valueRec && fieldFormat.transformOperator)
        //     value = FieldFormat.transformValue(value, fieldFormat.transformOperator, fieldFormat.transformOperand, false, valueRec, valueGetter);

        if (value)
            result = "true"

        return result;
    }

    static getDecimalPointCharacterFromFormat(format: string): string {
        const fieldFormat = new FieldFormat(format);

        // transform the columns format string to one we can work with
        fieldFormat.fieldFormatMode = FieldFormatMode.NumberFixedDecimal;
        fieldFormat.numberOfDecimals = 1;

        format = fieldFormat.toFormatString();

        let onePointOne = LocaleFormats.getFormattedNumberText(1.1, format);
        let decimalPointCharacter = onePointOne.substr(1, 1);

        return decimalPointCharacter;
    }

    static parseFloat(valueText: string): number {
        return LocaleFormats.parseFloatFromFormat(valueText, "N");
    }

    static parseFloatFromFormat(valueText: string, format: string): number {
        const fieldFormat = new FieldFormat(format);
        const localeFormats = LocaleFormats.getInstance();

        let locale = localeFormats._locale;
        if ( ! fieldFormat.localeOverride) {
            fieldFormat.localeOverride = locale;
        }

        format = fieldFormat.toFormatString();

        let value = 0;
        if (valueText) {
            const decimalPointCharacter = LocaleFormats.getDecimalPointCharacterFromFormat(format);
            let cleanedUpFloatText = "";

            for (let ix = 0; ix < valueText.length; ++ix) {
                const char = valueText[ix];
                if (char >= "0" && char <= "9")
                    cleanedUpFloatText += char;
                else if (char === decimalPointCharacter)
                    cleanedUpFloatText += ".";
                else if (char === "-")
                    cleanedUpFloatText += "-";
            }

            value = parseFloat(cleanedUpFloatText);
        }

        return value;
    }

    static parseDate(valueText: string, format: string): Date {
        const value = Globalize.parseDate(valueText, format); // TODO make this smarter
        return value;
    }

}
