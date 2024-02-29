import { Injectable } from "@angular/core";
import { TranslocoLocaleService } from "@ngneat/transloco-locale";
import Config from "../config/config";

@Injectable({
    providedIn: 'root',
})
export class LocalizationUtilities {
    constructor(
        private translocoLocaleService: TranslocoLocaleService
    ) {
    }

    localizeNumber(value: number | string) {
        const localizedNumber: string = this.translocoLocaleService.localizeNumber(value, 'decimal', this.translocoLocaleService.getLocale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        const numberWithAbbreviation = localizedNumber + Config.DRAWINGSCALE.drawingUoM.abbreviation;
        return numberWithAbbreviation;
    }
}