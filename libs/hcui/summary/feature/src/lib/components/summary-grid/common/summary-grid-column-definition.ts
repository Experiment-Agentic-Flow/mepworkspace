import { Injectable } from '@angular/core';
import { DiscountMultiplierCellTemplateComponent, PricePerUnitTemplateComponent } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { createColumnOptions } from '@hcworkspace/hcui/shared/ui';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root'
})
export class SummaryGridColumnDefinition {
  constructor(private translocoService: TranslocoService) { 
    
  }

  itemType = createColumnOptions({
    dataField: 'itemType',
    caption: this.translocoService.translate('summary.grid.itemType'),
    cellTemplate: 'defaultCell',
    allowSorting: false
  });

  catalogNumber = createColumnOptions({
    dataField: 'catalogueNumber',
    caption: this.translocoService.translate('summary.grid.catalogueNumber'),
    cellTemplate: 'defaultCell',
    allowSorting: false
  });

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    caption: this.translocoService.translate('summary.grid.itemDescription'),
    cellTemplate: 'defaultCell',
    width: 300,
    allowSorting: false
  });

  size = createColumnOptions({
    dataField: 'size',
    caption: this.translocoService.translate('summary.grid.size'),
    cellTemplate: 'defaultCell',
    allowSorting: false
  });

  manufacturer = createColumnOptions({
    dataField: 'manufacturer',
    caption: this.translocoService.translate('summary.grid.manufacturer'),
    cellTemplate: 'defaultCell',
    allowSorting: false
  });

  vendor = createColumnOptions({
    dataField: 'vendor',
    caption: this.translocoService.translate('summary.grid.vendor'),
    cellTemplate: 'defaultCell',
    allowSorting: false
  });

  quantity = createColumnOptions({
    alignment: 'right',
    dataField: 'quantity',
    caption: this.translocoService.translate('summary.grid.quantity'),
    cellTemplate: 'precisionTwoCell',
    allowSorting: false
  });

  price = createColumnOptions({
    alignment: 'right',
    dataField: 'price',
    caption: this.translocoService.translate('summary.grid.price'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    allowSorting: false
  });

  discountMultiplier = createColumnOptions({
    alignment: 'right',
    dataField: 'discountMultiplier',
    caption: this.translocoService.translate('summary.grid.discountMultiplier'),
    customCellTemplate: { templateName: 'discountMultiplierTemplate', component: DiscountMultiplierCellTemplateComponent },
    allowSorting: false
  });

  netPrice = createColumnOptions({
    alignment: 'right',
    dataField: 'netPrice',
    caption: this.translocoService.translate('summary.grid.netPrice'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    allowSorting: false
  });

  labor = createColumnOptions({
    alignment: 'right',
    dataField: 'laborHours',
    caption: `${this.translocoService.translate('summary.grid.labor')} (${this.translocoService.translate('summary.grid.hrs')})`,
    headerCellTemplate: 'defaultHeaderCell',
    cellTemplate: 'precisionThreeCell',
    allowSorting: false
  });

  pricePerUnit = createColumnOptions({
    alignment: 'right',
    dataField: 'pricePerUnit',
    caption: this.translocoService.translate('summary.grid.pricePer'),
    customCellTemplate: { templateName: 'pricePerUnitTemplate', component: PricePerUnitTemplateComponent },
    allowSorting: false
  });

  totalPrice = createColumnOptions({
    alignment: 'right',
    dataField: 'totalPrice',
    caption: this.translocoService.translate('summary.grid.totalPrice'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    allowSorting: false
  });

  totalLabor = createColumnOptions({
    alignment: 'right',
    dataField: 'totalLabor',
    caption: `${this.translocoService.translate('summary.grid.totalLabor')} (${this.translocoService.translate('summary.grid.hrs')})`,
    headerCellTemplate: 'defaultHeaderCell',
    cellTemplate: 'precisionThreeCell',
    allowSorting: false
  });
}
