import { Injectable } from "@angular/core";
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

    get wijmoDateAndTimeControlFormatShort(): string {
        return this.wijmoDateControlFormatShort + " " + this.wijmoTimeControlFormatShort;
    }

    get wijmoDateControlFormatShort(): string {
        return "ddd, MMM dd yyyy";
    }

    get wijmoDateFormat(): string {
        return "dddd, MMMM dd, yyyy";
    }

    get wijmoTimeControlFormat(): string {
        if (this.use24HourTime)
            return "HH:mm:ss";

        return "hh:mm:ss tt";
    }

    get wijmoTimeControlFormatShort(): string {
        if (this.use24HourTime)
            return "HH:mm";

        return "hh:mm tt";
    }

}
