import { Injectable } from "@angular/core";
import { FormatParse } from "./formatparse";
import { LocaleId, LocalizationManager } from "./LocalizationManager";

@Injectable({ providedIn: "root" })
export class DateTimeFormats {

    public localeId : LocaleId;

    // NOTE: The getters in this class are not static because we plan to make
    // these work better in regards to i18n and/or at some point let
    // the user have some control of what formats to use.  So you should add
    // this class in the constructor args of any components that needs Angular
    // date pipe date formatting or has Wijmo date or time controls.
    // See the EstimateDetailsComponent as an example.

    constructor(private readonly _localizationManager: LocalizationManager) {
        // at some point we would inject the user settings manager
        // to make these formats user customizable (and do better i18n)

        if (this._localizationManager)
            this.localeId = this._localizationManager.getLocaleId();
        else
            this.localeId = new LocaleId("en-US");
    }

    public get use24HourTime(): boolean {
        // TODO: this is not exact, but most english-speaking countries use 12 hour time
        if (this.localeId.primary === "en")
            return false;

        return true;
    }
/*

    private get useFranceDate(): boolean {
        if (this.localeId.primary === "fr" && this.localeId.region === "FR")
            return true;

        return false;
    }

    private get useIndiaDate(): boolean {
        if (this.localeId.region === "IN")
            return true;

        return false;
    }

    private get useUSADate(): boolean {
        if ((this.localeId.primary === "en" && this.localeId.region === "US") || 
            (this.localeId.primary === "" && this.localeId.region === ""))
            return true;

        return false;
    }

    private get useGermanDate(): boolean {
        if (this.localeId.primary === "de" && (this.localeId.region === "DE" || this.localeId.region === "CH" || this.localeId.region === "AT"))
            return true;

        return false;
    }

    public formatShortDateAndTime(value: Date | string): string {
        if ( ! value)
            return "";

        return FormatParse.getFormattedDateText(value, "D0:T0"); 
    }

    public formatShortDateAndTimeWithSeconds(value: Date | string): string {
        if ( ! value)
            return "";

        return FormatParse.getFormattedDateText(value, "D0:T1"); 
    }


    public formatMediumDateAndTime(value: Date | string): string {
        if ( ! value)
            return "";

        return FormatParse.getFormattedDateText(value, "D1:T0"); 
    }

    public formatMediumDateAndTimeWithSeconds(value: Date | string): string {
        if ( ! value)
            return "";

        return FormatParse.getFormattedDateText(value, "D1:T1"); 
    }

    public formatLongDateAndTime(value: Date | string): string {
        if ( ! value)
            return "";

        return FormatParse.getFormattedDateText(value, "D2:T0"); 
    }

    public formatLongDateAndTimeWithSeconds(value: Date | string): string {
        if ( ! value)
            return "";

        return FormatParse.getFormattedDateText(value, "D2:T1"); 
    }

    public formatIsoDateAndTime(value: Date | string): string {
        if ( ! value)
            return "";

        return FormatParse.getFormattedDateText(value, "DI:TI"); 
    }

    // The following formats are sutable for using in html with the date pipe,
    // e.g.  {{contentEntry.contentDate | date: dateTimeFormats.mediumDate}}
    // https://angular.io/api/common/DatePipe
    //
    
    get mediumDate(): string {

        if (this.useGermanDate)
            return "dd.MM.yyyy"

        if (this.useFranceDate || this.useIndiaDate || this.localeId.primary === "nl")
            return "dd-MM-yyyy";

        return "MMM dd yyyy";
    }

    get shortDate(): string {
        if (this.useGermanDate)
            return "dd.MM.yy";

        if (this.useFranceDate || this.useIndiaDate || this.localeId.primary === "nl")
            return "dd-MM-yy";

        return this.useUSADate ? "MM/dd/yy" : "dd/MM/yy";
    }

    get mediumTime(): string {
        if (this.use24HourTime)
            return "HH:mm";

        return "hh:mm a";
    }

    get shortTime(): string {
        if (this.use24HourTime)
            return "H:mm";

        return "h:mm a";
    }

    get shortDateWithoutYear(): string {
        if (this.localeId.primary === "en")
            return "MMM d";

        // TODO: figure out the preferred way to do this one in other languages.  At minimum
        // we know most non-English languages put the date before the month
        return "d MMM";
    }

    get shortDayOfWeek(): string {
        return "EEE";
    }

    get mediumDateAndTime(): string {
        return this.mediumDate + " " + this.mediumTime;
    }

    get longDate(): string {
        return "EEEE MMMM d yyyy";
    }
*/
    // add any additional formats as needed, but if possible use one of the above ones



    // The following formats are for Wijmo date and time controls.  Note that
    // Wijmo format strings can be slightly different from Angular ones (Wijmo is same as .NET)
    // https://demos.wijmo.com/5/Angular/WijmoHelp/WijmoHelp/topic/wijmo.Globalize.Class.html#formatDate
    //
    get wijmoDateAndTimeControlFormat(): string {
        return this.wijmoDateControlFormat + " " + this.wijmoTimeControlFormat;
    }

    get wijmoDateControlFormat(): string {
        return "dddd, MMMM dd yyyy";
    }

    get wijmoDateFormat(): string {
        return "dddd, MMMM dd, yyyy";
    }

    get wijmoTimeControlFormat(): string {
        if (this.use24HourTime)
            return "HH:mm:ss";

        return "hh:mm:ss tt";
    }
}
