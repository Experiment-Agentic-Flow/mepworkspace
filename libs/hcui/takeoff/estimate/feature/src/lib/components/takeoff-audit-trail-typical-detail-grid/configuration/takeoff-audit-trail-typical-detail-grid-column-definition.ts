import { Injectable } from '@angular/core';
import {
  createColumnOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { AssemblyType, CalculationBaseType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

@Injectable()
export class TakeoffAuditTrailTypicalDetailGridColumnDefinition  {

  constructor(private translocoService: TranslocoService) {
  }
  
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

  countCalculateDisplayValue(lineItem) {
    if (
      lineItem.assemblyType === AssemblyType.Count ||
      lineItem.assemblyType === AssemblyType.LengthAndCount
    ) {
       return lineItem.assemblyCount;
    } else if (lineItem.measureType?.toLowerCase() === ItemMeasureType.Count) {
      return lineItem.quantity;
    } else {
      return null
    }
  }

  lengthCalculateDisplayValue(lineItem) {
    if (
      lineItem.assemblyType === AssemblyType.Length ||
      lineItem.assemblyType === AssemblyType.LengthAndCount
    ) {
      return lineItem.assemblyLength;
    } else if (lineItem.measureType?.toLowerCase() === ItemMeasureType.Length) {
      return lineItem.quantity;
    } else {
      return null
    }
    
  }
  
  
}
