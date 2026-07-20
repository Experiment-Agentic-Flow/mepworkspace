import { Injectable } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import {
  AssemblyItemUi,
  ItemSourceType,
  MeasureType,
} from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { Guid } from 'guid-typescript';
import { calculateLaborHours, calculateUnitPrice } from './calculation-helper';

@Injectable()
export class WorkbenchAssemblyItemConverterService {
  constructor() {}

  convert(item: any) {
    return this.convertFromTopazAssemblyToToAssemblyItem(item);
  }

  private convertFromTopazAssemblyToToAssemblyItem(item: any) {
    let priceUnit = 1;
    if (item.priceQuantity) {
      priceUnit = item.priceQuantity;
    } else if (item.laborQuantity) {
      priceUnit = item.laborQuantity;
    }
    let laborUnit = 1;
    if (item.laborQuantity) {
      laborUnit = item.laborQuantity;
    } else if (item.priceQuantity) {
      laborUnit = item.priceQuantity;
    }

    let assemblyItem = {
      id: Guid.create().toString(), //Temporary id to be replaced by the backend (it is required to make edit individual items on the grid)
      sourceId: item.itemId,
      source: item.catalog === Catalog.TopazComponent ? ItemSourceType.Topaz : ItemSourceType.ContentListManager,
      calculationBase: item.assemblyItemCalculationBase,
      //Used to display the proper icon in the grid
      measureType:
        item.measureType?.toLowerCase() === MeasureType.Length.toLowerCase() ? MeasureType.Length : MeasureType.Count,
      quantity: item.quantity,
      frequency: item.assemblyItemFrequency,
      itemDescription: item.itemDescription,
      size: item.size,
      price: calculateUnitPrice(item.unitPrice, priceUnit),
      labor: calculateLaborHours(item.laborHours, laborUnit),
      priceUnit: priceUnit,
      laborUnit: laborUnit,
      catalogNumber: item.catalogNumber,
      manufacturerName: item.manufacturerName,
      installationType: item.installationType,
      color: item.color,
      material: item.materialName,
      finish: item.finish,
      isQuotedItem: item.isQuotedItem ?? false,
    } as AssemblyItemUi;

    return assemblyItem;
  }
}
