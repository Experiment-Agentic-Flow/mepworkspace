import { inject, Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { MeasureType } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { getSourceKey } from '@hcworkspace/hcui/takeoff/shared/util';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { SourceCellTemplateComponent } from '@hcworkspace/hcui/takeoff/shared/ui';

@Injectable()
export class TakeoffAuditTrailAssemblyDetailGridColumnDefinition {
  private readonly featureFlagsApi = inject(FeatureFlagsApi);

  constructor(private translocoService: TranslocoService) {}

  catalogNumber = createColumnOptions({
    dataField: 'catalogNumber',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.catalogueNumber'),
    allowSorting: false,
    allowFiltering: false,
    width: 150,
  });

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.itemDescription'),
    width: 300,
    allowSorting: false,
    allowFiltering: false,
  });

  size = createColumnOptions({
    dataField: 'sizeString',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.size'),
    allowSorting: false,
    allowFiltering: false,
    width: 135,
  });

  installationType = createColumnOptions({
    dataField: 'componentProperties.installationType',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.installationType'),
    allowSorting: false,
    allowFiltering: false,
    width: 125,
  });

  manufacturer = createColumnOptions({
    dataField: 'manufacturer',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.manufacturer'),
    allowSorting: false,
    allowFiltering: false,
    width: 150,
  });

  material = createColumnOptions({
    dataField: 'componentProperties.material',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.material'),
    allowSorting: false,
    allowFiltering: false,
    width: 150,
  });

  color = createColumnOptions({
    dataField: 'componentProperties.color',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.color'),
    allowSorting: false,
    allowFiltering: false,
    width: 125,
  });

  finish = createColumnOptions({
    dataField: 'componentProperties.finish',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.finish'),
    allowSorting: false,
    allowFiltering: false,
    width: 125,
  });

  length = createColumnOptions({
    alignment: 'right',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.length'),
    dataField: 'length',
    name: 'length',
    width: 95,
    cellTemplate: 'precisionTwoCell',
    allowSorting: false,
    allowFiltering: false,
    calculateDisplayValue: (lineItem) => {
      return lineItem.measureType.toLowerCase() === MeasureType.Length.toLowerCase() ? lineItem.quantity : null;
    }
  });

  count = createColumnOptions({
    alignment: 'right',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.count'),
    dataField: 'count',
    name: 'count',
    width: 95,
    cellTemplate: 'precisionTwoCell',
    allowSorting: false,
    allowFiltering: false,
    calculateDisplayValue: (lineItem) => {
      return lineItem.measureType.toLowerCase() === MeasureType.Count.toLowerCase() ? lineItem.quantity : null;
    }
  });

  source = createColumnOptions({
    dataField: 'catalog',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.source'),
    allowSorting: false,
    allowFiltering: false,
    width: 150,
    calculateCellValue: (lineItem: EstimateLineItem) => getSourceKey(lineItem, this.featureFlagsApi.isUkLicense()),
    customCellTemplate: {
      templateName: 'sourceTemplate',
      component: SourceCellTemplateComponent,
    },
  });

  quotedItem = createColumnOptions({
    dataType: 'boolean',
    dataField: 'priceOrigin',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.quotedItem'),
    allowSorting: false,
    allowFiltering: false,
    width: 60,
    showEditorAlways: true,
    alignment: 'center',
    calculateCellValue: (lineItem) => {
      return lineItem.priceOrigin === PriceOrigin.Quoted;
    },
  });
}
