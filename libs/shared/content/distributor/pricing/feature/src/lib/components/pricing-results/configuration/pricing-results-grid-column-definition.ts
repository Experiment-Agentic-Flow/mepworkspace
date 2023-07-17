import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { Injectable } from '@angular/core';

@Injectable()
export class PricingResultsGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  get itemDescription(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'itemDescription',
      caption: this.translocoService.translate('distributorPricing.priceResultsGrid.itemDescription'),
      width: 300,
      allowFiltering: true,
    });
  }
  get size(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'size',
      caption: this.translocoService.translate('distributorPricing.priceResultsGrid.size'),
      allowFiltering: true,
    });
  }
  get priceQuantity(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'uom',
      caption: this.translocoService.translate('distributorPricing.priceResultsGrid.priceUnit'),
      alignment: 'right',
      allowFiltering: true,
    });
  }
  get quantity(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'quantity',
      caption: this.translocoService.translate('distributorPricing.priceResultsGrid.quantity'),
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
      allowFiltering: true,
    });
  }
  get acceptedPrice(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'acceptedPrice',
      caption: `${this.translocoService.translate('distributorPricing.priceResultsGrid.acceptedPrice')} 
      (${this.translocoService.translate('distributorPricing.priceResultsGrid.currencySymbol')})`,
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
      allowFiltering: true,
      dataType:'number'
    });
  }
  get budget(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'budget',
      caption: `${this.translocoService.translate('distributorPricing.priceResultsGrid.budget')} 
      (${this.translocoService.translate('distributorPricing.priceResultsGrid.currencySymbol')})`,
      alignment: 'right',
      cellTemplate: 'precisionTwoCell',
      allowFiltering: true,
    });
  }
}
