import { Injectable } from '@angular/core';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DistributorPriceCellTemplateComponent } from '../../../templates/distributor-price-cell-template.component';
import { DistributorStockCellTemplateComponent } from '../../../templates/distributor-stock-cell-template.component';

@Injectable()
export class PricingResultsGridDistributorColumnDefinition {
  constructor() {}

  distributor(distributor: Distributor): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: distributor.distributorId,
      caption: distributor.name,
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
