import { inject, Injectable } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MeasureTypeCellTemplateComponent } from '@hcworkspace/takeoff/estimate/ui';
import { TranslocoService } from '@ngneat/transloco';
import { take } from 'rxjs';

@Injectable()
export class TakeoffItemToReplaceGridColumnDefinition {
  private readonly featureFlagsApi = inject(FeatureFlagsApi);

  constructor(public translocoService: TranslocoService) {
    this.featureFlagsApi.featureTopazUserPricing$.pipe(take(1)).subscribe((hasFeatureTopazUserPricing) => {
      this.price.dataField = hasFeatureTopazUserPricing ? 'netPrice' : 'unitPrice';
    });
  }

  catalogNumber = createColumnOptions({
    dataField: 'catalogNumber',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.catalogueNumber'),
  });

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.itemDescription'),
    width: 300,
  });

  size = createColumnOptions({
    dataField: 'sizeString',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.size'),
  });

  itemIs = createColumnOptions({
    dataField: 'measureType',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.itemIs'),
    customCellTemplate: {
      templateName: 'measureTypeTemplate',
      component: MeasureTypeCellTemplateComponent,
    },
  });

  itemType = createColumnOptions({
    dataField: 'itemType',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.itemType'),
  });

  manufacturer = createColumnOptions({
    dataField: 'manufacturer',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.manufacturer'),
  });

  price = createColumnOptions({
    alignment: 'right',
    dataField: 'unitPrice',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.price'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
  });

  labor = createColumnOptions({
    alignment: 'right',
    dataField: 'labor',
    caption: `${this.translocoService.translate(
      'estimateTakeoffFeature.grid.labor'
    )} (${this.translocoService.translate('estimateTakeoffFeature.grid.hrs')})`,
    cellTemplate: 'precisionThreeCell',
  });

  priceUnit = createColumnOptions({
    dataField: 'priceQuantity',
    alignment: 'right',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.priceUnit'),
  });

  laborUnit = createColumnOptions({
    dataField: 'laborQuantity',
    alignment: 'right',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.laborUnit'),
  });
}
