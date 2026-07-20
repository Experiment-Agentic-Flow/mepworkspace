import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';

@Injectable({
  providedIn: 'root',
})
export class ScalesSettingsGridColumnDefinition {
  constructor(
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService
  ) {}
  name = createColumnOptions({
    dataField: 'name',
    caption: this.translocoService.translate('scalesFeature.scalesList.name'),
    cssClass: 'read-only-cell',
    allowSearch: true,
    width: '35%',
    sortIndex: 0,
    sortOrder: 'asc',
    allowSorting: true,
  });

  screenLength = createColumnOptions({
    dataField: 'screenLength',
    caption: this.translocoService.translate('scalesFeature.scalesList.screenLength'),
    cssClass: 'read-only-cell',
    allowSearch: true,
    width: '35%',
    calculateCellValue: (rowData) =>
      `${this.translocoLocaleService.localizeNumber(rowData.screenLength, 'decimal', this.translocoLocaleService.getLocale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${this.translocoService.translate(
        `scalesFeature.scaleUnitTypes.${rowData.screenUnitType}`
      )}`,
    allowSorting: true,
    sortingMethod: (value1, value2) => this.screenAndDrawingLengthSorter(value1, value2),
    calculateSortValue: (rowData) => String(rowData.screenLength) + ' ' + rowData.screenUnitType,
  });

  drawingLength = createColumnOptions({
    dataField: 'drawingLength',
    caption: this.translocoService.translate('scalesFeature.scalesList.drawingLength'),
    cssClass: 'read-only-cell',
    allowSearch: true,
    width: '30%',
    calculateCellValue: (rowData) =>
      `${this.translocoLocaleService.localizeNumber(rowData.drawingLength, 'decimal', this.translocoLocaleService.getLocale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${this.translocoService.translate(
        `scalesFeature.scaleUnitTypes.${rowData.drawingUnitType}`
      )}`,
    allowSorting: true,
    sortingMethod: (value1, value2) => this.screenAndDrawingLengthSorter(value1, value2),
    calculateSortValue: (rowData) => String(rowData.drawingLength) + ' ' + rowData.drawingUnitType,
  });

  private screenAndDrawingLengthSorter(value1, value2) {
    // Handling null values
    if (!value1 && value2) return -1;
    if (!value1 && !value2) return 0;
    if (value1 && !value2) return 1;

    const value1AsArray = value1.split(' ');
    const value2AsArray = value2.split(' ');

    if (value1AsArray[1] === value2AsArray[1]) {
      if (Number(value1AsArray[0]) < Number(value2AsArray[0])) return -1;
      if (Number(value1AsArray[0]) > Number(value2AsArray[0])) return 1;
      if (Number(value1AsArray[0]) === Number(value2AsArray[0])) return 0;
    } else {
      return value1AsArray[1].localeCompare(value2AsArray[1]);
    }
  }
}
