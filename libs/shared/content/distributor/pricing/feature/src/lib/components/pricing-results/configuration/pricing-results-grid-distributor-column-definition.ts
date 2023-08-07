import { Injectable } from '@angular/core';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DistributorPriceCellTemplateComponent } from '../../../templates/distributor-price-cell-template.component';
import { DistributorStockCellTemplateComponent } from '../../../templates/distributor-stock-cell-template.component';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../../../application-services/state.service';

@Injectable()
export class PricingResultsGridDistributorColumnDefinition {
  isCurrencySymbolVisible = false;

  constructor(private translocoService: TranslocoService, private stateService: StateService) {
    this.stateService.isCurrencySymbolVisible$.subscribe((isVisible: boolean) => {
      this.isCurrencySymbolVisible = isVisible;
    });
  }

  distributor(distributor: Distributor): MEPColumnOptions {
    if (this.isCurrencySymbolVisible) {
      return createColumnOptions({
        alignment: 'right',
        dataField: distributor.distributorId,
        caption:
        distributor.name +` (${this.translocoService.translate('distributorPricing.priceResultsGrid.currencySymbol')})`,
        cssClass: 'distributorColumn',
        customCellTemplate: {
          templateName: 'distributorPriceTemplate',
          component: DistributorPriceCellTemplateComponent,
        },
      });
    } else {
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
