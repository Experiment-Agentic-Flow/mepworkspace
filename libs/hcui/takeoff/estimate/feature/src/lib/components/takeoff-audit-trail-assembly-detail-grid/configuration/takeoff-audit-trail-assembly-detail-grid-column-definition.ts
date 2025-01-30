import { Injectable } from '@angular/core';
import {
  createColumnOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { CountLengthCellTemplateComponent } from '../../templates/count-length-cell-template/count-length-cell-template.component';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

@Injectable()
export class TakeoffAuditTrailAssemblyDetailGridColumnDefinition  {

  constructor(private translocoService: TranslocoService) {
  }
  
  catalogNumber = createColumnOptions({
    dataField: 'catalogNumber',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.catalogueNumber'),
    allowSorting: false,
    allowFiltering: false,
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
  });

  installationType = createColumnOptions({
    dataField: 'componentProperties.installationType',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.installationType'),
    allowSorting: false,
    allowFiltering: false,
  });

  manufacturer = createColumnOptions({
    dataField: 'manufacturer',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.manufacturer'),
    allowSorting: false,
    allowFiltering: false,
  });

  material = createColumnOptions({
    dataField: 'componentProperties.material',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.material'),
    allowSorting: false,
    allowFiltering: false,
  });

  color = createColumnOptions({
    dataField: 'componentProperties.color',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.color'),
    allowSorting: false,
    allowFiltering: false,
  });

  finish = createColumnOptions({
    dataField: 'componentProperties.finish',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.finish'),
    allowSorting: false,
    allowFiltering: false,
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
      AssemblyType.Count === lineItem.assemblyType ||
      AssemblyType.LengthAndCount === lineItem.assemblyType
    ) {
      return lineItem.assemblyCount;
    } else if (lineItem.measureType.toLowerCase() === ItemMeasureType.Count) {
      return lineItem.quantity;
    } 
    else {
      return null;
    }
  }

  lengthCalculateDisplayValue(lineItem) {
    if (
      AssemblyType.Length === lineItem.assemblyType ||
      AssemblyType.LengthAndCount === lineItem.assemblyType
    ) {
      return lineItem.assemblyLength;
    } else if (lineItem.measureType.toLowerCase() === ItemMeasureType.Length) {
      return lineItem.quantity;
    } else {
      return null
    }
   
  }
}
