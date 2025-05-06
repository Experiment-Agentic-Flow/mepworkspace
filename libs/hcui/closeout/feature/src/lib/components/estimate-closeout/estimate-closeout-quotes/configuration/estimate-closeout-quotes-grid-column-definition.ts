import { Injectable } from '@angular/core';
import { createColumnOptions, getDateFormatter } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root',
})
export class EstimateCloseoutQuotesGridColumnDefinition {
  constructor(private translocoService: TranslocoService) { }

  description = createColumnOptions({
    dataField: 'description',
    caption: this.translocoService.translate('closeoutFeature.quotesGrid.columns.description'),
    allowSorting: false,    
    allowFiltering: false,
    width: '30%',
  });

  supplier = createColumnOptions({
    dataField: 'supplier',
    caption: this.translocoService.translate('closeoutFeature.quotesGrid.columns.supplier'),
    allowSorting: false,
    allowFiltering: false,
    width: '15%',
  });

  cost = createColumnOptions({    
    dataField: 'cost',
    caption: this.translocoService.translate('closeoutFeature.quotesGrid.columns.cost'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    allowSorting: false,  
  });


  costAdjPercent = createColumnOptions({
    dataField: 'costAdjPercent',
    caption: this.translocoService.translate('closeoutFeature.quotesGrid.columns.costAdjPercent'),
    cellTemplate: 'precisionTwoCell',
    allowSorting: false,  
  });

  costAdjAmount = createColumnOptions({
    dataField: 'costAdjAmount',
    caption: this.translocoService.translate('closeoutFeature.quotesGrid.columns.costAdjAmount'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    allowSorting: false,  
  });

  netCost = createColumnOptions({
    dataField: 'netCost',
    caption: this.translocoService.translate('closeoutFeature.quotesGrid.columns.netCost'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    allowSorting: false,  
  });

  tax = createColumnOptions({
    dataField: 'tax',
    caption: this.translocoService.translate('closeoutFeature.quotesGrid.columns.tax'),
    cellTemplate: 'precisionTwoCell',
    allowSorting: false,  
  });

  overhead = createColumnOptions({
    dataField: 'overhead',
    caption: this.translocoService.translate('closeoutFeature.quotesGrid.columns.overhead'),
    cellTemplate: 'precisionTwoCell',
    allowSorting: false,  
  });

  markup = createColumnOptions({
    dataField: 'markup',
    caption: this.translocoService.translate('closeoutFeature.quotesGrid.columns.markup'),
    cellTemplate: 'precisionTwoCell',
    allowSorting: false,    
  });


  total = createColumnOptions({
    alignment: 'right',
    dataField: 'total',
    caption: this.translocoService.translate('closeoutFeature.quotesGrid.columns.total'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    allowSorting: false, 
  });

  
}
