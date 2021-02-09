import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { GridColumn } from '@hcworkspace/hcui/estimate-takeoff/data-access';

@Injectable({
  providedIn: 'root'
})
export class ColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  catalogNumber: GridColumn = {
    dataField: 'catalogNumber',
    caption: this.translocoService.translate('estimateTakeoff.grid.catalogueNumber'),
    allowFiltering: true,
    allowEditing: false
  };

  itemDescription: GridColumn = {
    dataField: 'itemDescription',
    caption: this.translocoService.translate('estimateTakeoff.grid.itemDescription'),
    allowFiltering: true,
    allowEditing: false,
    width: 270
  };

  size: GridColumn = {
    dataField: 'sizeString',
    caption: this.translocoService.translate('estimateTakeoff.grid.size'),
    allowFiltering: true,
    minWidth: 50,
    cssClass: 'editable-cell',
    editCellTemplate: 'sizeEditTemplate'
  };

  quantity: GridColumn = {
    dataField: 'quantity',
    caption: this.translocoService.translate('estimateTakeoff.grid.quantity'),
    allowFiltering: true,
    cellTemplate: 'precisionTwoCell',
    editCellTemplate: 'quantityEditTemplate'
  };

  unitPrice: GridColumn = {
    dataField: 'unitPrice',
    allowFiltering: true,
    allowEditing: false,
    cellTextAlign: 'right',
    cellTemplate: 'precisionTwoCell',
    headerCellTemplate: 'unitPriceHeaderTemplate'
  };

  discountMultiplier: GridColumn = {
    dataField: 'discountMultiplier',
    caption: this.translocoService.translate('estimateTakeoff.grid.discountMultiplier'),
    allowFiltering: true,
    allowEditing: false,
    cellTemplate: 'discountMultiplierTemplate'
  };

  netPrice: GridColumn = {
    dataField: 'netPrice',
    allowFiltering: true,
    allowEditing: false,
    cellTemplate: 'precisionTwoCell',
    headerCellTemplate: 'netPriceHeaderTemplate'
  };

  labor: GridColumn = {
    dataField: 'labor',
    caption: `${this.translocoService.translate('estimateTakeoff.grid.labor')} (${this.translocoService.translate(
      'estimateTakeoff.grid.hrs'
    )})`,
    allowFiltering: true,
    allowEditing: false,
    cellTemplate: 'precisionThreeCell'
  };

  priceLaborUnitDisplayValue: GridColumn = {
    dataField: 'priceLaborUnitDisplayValue',
    caption: `${this.translocoService.translate('estimateTakeoff.grid.priceLaborUnit')}`,
    allowFiltering: true,
    allowEditing: false
  };

  priceTotal: GridColumn = {
    dataField: 'priceTotal',
    allowFiltering: true,
    allowEditing: false,
    cssClass: 'price-total-template',
    cellTemplate: 'precisionTwoCell',
    headerCellTemplate: 'priceTotalHeaderTemplate'
  };

  laborTotal: GridColumn = {
    dataField: 'laborTotal',
    caption: `${this.translocoService.translate('estimateTakeoff.grid.totalLabor')} (${this.translocoService.translate(
      'estimateTakeoff.grid.hrs'
    )})`,
    allowFiltering: true,
    allowEditing: false,
    cssClass: 'labor-total-template',
    cellTemplate: 'precisionThreeCell'
  };
}
