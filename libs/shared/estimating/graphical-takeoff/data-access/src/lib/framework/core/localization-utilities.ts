import { Injectable } from '@angular/core';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';

@Injectable({
  providedIn: 'root',
})
export class LocalizationUtilities {
  constructor(
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private translocoLocaleService: TranslocoLocaleService
  ) {}

  localizeNumber(value: number | string, uoMAbbreviation?: string): string {
    const localizedNumber: string = this.translocoLocaleService.localizeNumber(
      value,
      'decimal',
      this.translocoLocaleService.getLocale(),
      { minimumFractionDigits: 2, maximumFractionDigits: 2 }
    );
    const numberWithAbbreviation =
      localizedNumber +
      (uoMAbbreviation || this.sharedGraphicalTakeoffFacade.loadedDrawingScale().drawingUoM.abbreviation);
    return numberWithAbbreviation;
  }
}
