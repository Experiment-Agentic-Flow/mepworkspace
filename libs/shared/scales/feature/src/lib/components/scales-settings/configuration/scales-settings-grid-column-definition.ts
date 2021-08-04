import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root'
})
export class ScalesSettingsGridColumnDefinition {
  constructor(private translocoService: TranslocoService) { }
  name = createColumnOptions({
    dataField: 'name',
    caption: this.translocoService.translate('scalesFeature.scalesList.name'),
    cssClass: 'read-only-cell',
    allowSorting: true,
    allowSearch: true,
    width: '35%',
  });

  screenLength = createColumnOptions({
    dataField: 'screenLength',
    caption: this.translocoService.translate('scalesFeature.scalesList.screenLength'),
    cssClass: 'read-only-cell',
    allowSorting: true,
    allowSearch: true,
    width: '35%',
    calculateCellValue: (rowData) => { return rowData.screenLength + ' ' + rowData.screenLengthUoM }
  });

  drawingLength = createColumnOptions({
    dataField: 'drawingLength',
    caption: this.translocoService.translate('scalesFeature.scalesList.drawingLength'),
    cssClass: 'read-only-cell',
    allowSorting: true,
    allowSearch: true,
    width: '30%',
    calculateCellValue: (rowData) => { return rowData.drawingLength + ' ' + rowData.drawingUoM }
  });

}
