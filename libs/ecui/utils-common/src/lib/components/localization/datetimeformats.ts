import { Injectable } from "@angular/core";
import { LocaleId } from "./LocalizationManager";
import { FormatParse } from "./formatparse";

@Injectable({ providedIn: "root" })
export class DateTimeFormats {

    public getLocale(): string {
        return FormatParse.getLocale();
    };

    public get localeId(): LocaleId {
        return new LocaleId(this.getLocale()); 
    }

    // NOTE: The getters in this class are not static because we plan to make
    // these work better in regards to i18n and/or at some point let
    // the user have some control of what formats to use.  So you should add
    // this class in the constructor args of any components that needs Angular
    // date pipe date formatting or has Wijmo date or time controls.
    // See the EstimateDetailsComponent as an example.

    constructor() {
    }

    public get use24HourTime(): boolean {
        // TODO: this is not exact, but most english-speaking countries use 12 hour time
        if (this.localeId.primary === "en")
            return false;

        return true;
    }

    // The following formats are for Wijmo date and time controls.  Note that
    // Wijmo format strings can be slightly different from Angular ones (Wijmo is same as .NET)
    // https://demos.wijmo.com/5/Angular/WijmoHelp/WijmoHelp/topic/wijmo.Globalize.Class.html#formatDate
    //
    get wijmoDateAndTimeControlFormat(): string {
        return this.wijmoDateControlFormat + " " + this.wijmoTimeControlFormat;
    }

    get wijmoDateControlFormat(): string {
        // we don't support a long format for dates for the wijmo control because wijmo has no way to specify the desired 
        // locale and you have to import a bunch of culture files.  So we always use a short (numbers) date format 
        return this.wijmoDateControlFormatShort;
    }

    get wijmoDateAndTimeControlFormatShort(): string {
        return this.wijmoDateControlFormatShort + " " + this.wijmoTimeControlFormatShort;
    }

    get wijmoDateControlFormatShort(): string {
        const dateSep = FormatParse.dateFormatSeparatorFromLocale(this.getLocale());
        const dateOrder = FormatParse.dateFormatShortOrderFromLocale(this.getLocale());
        let format: string;

        if (dateOrder === "YMD")
            format = `yyyy${dateSep}MM${dateSep}dd`;
        else if (dateOrder === "MDY")
            format = `MM${dateSep}dd${dateSep}yyyy`;
        else
            format = `dd${dateSep}MM${dateSep}yyyy`;

        return format;
    }

    get wijmoTimeControlFormat(): string {
        const timeSep = FormatParse.timeFormatSeparatorFromLocale(this.getLocale());
        if (this.use24HourTime)
            return `HH${timeSep}mm${timeSep}ss`;

        return `hh${timeSep}mm${timeSep}ss tt`;
    }

    get wijmoTimeControlFormatShort(): string {
        const timeSep = FormatParse.timeFormatSeparatorFromLocale(this.getLocale());
        if (this.use24HourTime)
            return `HH${timeSep}mm`;

        return `hh${timeSep}mm tt`;
    }
}
