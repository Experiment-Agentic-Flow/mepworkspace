import { Injectable } from '@angular/core';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DistributorPriceCellTemplateComponent } from '../../../templates/distributor-price-cell-template.component';
import { DistributorStockCellTemplateComponent } from '../../../templates/distributor-stock-cell-template.component';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class PricingResultsGridDistributorColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  distributor(distributor: Distributor): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: distributor.distributorId,
      caption: distributor.name + ` (${this.translocoService.translate('distributorPricing.priceResultsGrid.currencySymbol')})`,
      cssClass: 'distributorColumn',
      customCellTemplate: {
        templateName: 'distributorPriceTemplate',
        component: DistributorPriceCellTemplateComponent,
      },
    });
  }


  distributorStock(distributor: Distributor): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: distributor.distributorId + ' stock',
      caption: distributor.name + ' Stock',
      cssClass: 'distributorColumn',
      customCellTemplate: {
        templateName: 'distributorStockTemplate',
        component: DistributorStockCellTemplateComponent,
      },
    });
  }
}
