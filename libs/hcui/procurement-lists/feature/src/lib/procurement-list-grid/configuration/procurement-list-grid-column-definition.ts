import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { createColumnOptions } from '@hcworkspace/hcui/shared/ui';
import { DiscountMultiplierCellTemplateComponent } from '@hcworkspace/hcui/procurement-lists/ui';

@Injectable({
  providedIn: 'root',
})
export class ProcurementListGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  itemType = createColumnOptions({
    dataField: 'itemType',
    caption: this.translocoService.translate('procurementLists.grid.itemType'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: true,
  });

  catalogNumber = createColumnOptions({
    dataField: 'catalogNumber',
    caption: this.translocoService.translate('procurementLists.grid.catalogNumber'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: true,
  });

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    caption: this.translocoService.translate('procurementLists.grid.itemDescription'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: true,
  });

  size = createColumnOptions({
    dataField: 'sizeString',
    caption: this.translocoService.translate('procurementLists.grid.size'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: true,
  });

  remainingQuantity = createColumnOptions({
    dataField: 'remainingQuantity',
    caption: this.translocoService.translate('procurementLists.grid.remainingQuantity'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: true,
  });

  estimatedPrice = createColumnOptions({
    alignment: 'right',
    dataField: 'estimatedPrice',
    caption: this.translocoService.translate('procurementLists.grid.estimatedPrice'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: true,
  });

  priceUnit = createColumnOptions({
    alignment: 'right',
    dataField: 'unitPrice',
    caption: this.translocoService.translate('procurementLists.grid.price'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: true,
  });

  discountMultiplier = createColumnOptions({
    alignment: 'right',
    dataField: 'discountMultiplier',
    caption: this.translocoService.translate('procurementLists.grid.discount%'),
    customCellTemplate: {
      templateName: 'discountMultiplierTemplate',
      component: DiscountMultiplierCellTemplateComponent,
    },
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: true,
  });

  netPrice = createColumnOptions({
    alignment: 'right',
    dataField: 'netPrice',
    caption: this.translocoService.translate('procurementLists.grid.netPrice'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: true,
  });

  estimatedQuantity = createColumnOptions({
    alignment: 'right',
    dataField: 'quantity',
    caption: this.translocoService.translate('procurementLists.grid.estimatedQuantity'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: true,
  });

  procureQuantity = createColumnOptions({
    alignment: 'right',
    dataField: 'procureQuantity',
    caption: this.translocoService.translate('procurementLists.grid.procureQuantity'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: true,
  });

  orderedQuantity = createColumnOptions({
    alignment: 'right',
    dataField: 'orderedQuantity',
    caption: this.translocoService.translate('procurementLists.grid.orderedQuantity'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: true,
  });

  supplier = createColumnOptions({
    alignment: 'right',
    dataField: 'supplier',
    caption: this.translocoService.translate('procurementLists.grid.supplier'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: true,
  });

  manufacturer = createColumnOptions({
    alignment: 'right',
    dataField: 'manufacturer',
    caption: this.translocoService.translate('procurementLists.grid.manufacturer'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: true,
  });

  notes = createColumnOptions({
    alignment: 'right',
    dataField: 'notes',
    caption: this.translocoService.translate('procurementLists.grid.notes'),
    cssClass: 'read-only-cell',
    allowSorting: false,
    allowFiltering: true,
  });
}
