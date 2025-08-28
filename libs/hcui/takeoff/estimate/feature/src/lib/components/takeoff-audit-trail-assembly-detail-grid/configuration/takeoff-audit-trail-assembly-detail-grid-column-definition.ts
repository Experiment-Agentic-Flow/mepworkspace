import { Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { CalculationBaseType } from '@hcworkspace/data-models/estimate-models';
import { SourceCellTemplateComponent } from '../../templates/source-cell-template/source-cell-template.component';
import { PriceOrigin } from '@hcworkspace/takeoff/estimate/model';

@Injectable()
export class TakeoffAuditTrailAssemblyDetailGridColumnDefinition {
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
    calculateDisplayValue: this.lengthCalculateDisplayValue.bind(this),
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
    calculateDisplayValue: this.countCalculateDisplayValue.bind(this),
  });

  source = createColumnOptions({
    dataField: 'catalog',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.source'),
    customCellTemplate: {
      templateName: 'sourceTemplate',
      component: SourceCellTemplateComponent,
    },
    allowSorting: false,
    allowFiltering: false,
    width: 150,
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

  countCalculateDisplayValue(lineItem) {
    const calculationBase = lineItem.assemblyProperties.calculationBase;
    if (calculationBase === CalculationBaseType.Count) {
      return lineItem.quantity;
    } else {
      return null;
    }
  }

  lengthCalculateDisplayValue(lineItem) {
    const calculationBase = lineItem.assemblyProperties.calculationBase;
    if (calculationBase === CalculationBaseType.Length) {
      return lineItem.quantity;
    } else {
      return null;
    }
  }
}
