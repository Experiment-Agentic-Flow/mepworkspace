import { Injectable } from '@angular/core';
import { CalculationBaseType } from '@hcworkspace/data-models/estimate-models';
import {
  AssemblyItemUi,
  ItemSourceType,
  MeasureType,
} from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { Guid } from 'guid-typescript';

@Injectable()
export class TopazLibraryConverterService {
  constructor() {}

  convert(item: any) {
    return this.convertFromTopazToAssemblyItem(item);
  }

  private convertFromTopazToAssemblyItem(topazItem: any) {
    let itemData0 = topazItem.data[0];

    let priceUnit = 1;
    if (itemData0.priceQuantity) {
      priceUnit = itemData0.priceQuantity;
    } else if (itemData0.laborQuantity) {
      priceUnit = itemData0.laborQuantity;
    }
    let laborUnit = 1;
    if (itemData0.laborQuantity) {
      laborUnit = itemData0.laborQuantity;
    } else if (itemData0.priceQuantity) {
      laborUnit = itemData0.priceQuantity;
    }

    let assemblyItem = {
      id: Guid.create().toString(), //Temporary id to be replaced by the backend (it is required to make edit individual items on the grid)
      sourceId: itemData0.id,
      source: ItemSourceType.Topaz,
      calculationBase:
        itemData0.measureType === MeasureType.Length ? CalculationBaseType.Length : CalculationBaseType.Count,
      //Used to display proper icon in the grid
      measureType:
        itemData0.measureType?.toLowerCase() === MeasureType.Length.toLowerCase()
          ? MeasureType.Length
          : MeasureType.Count,
      quantity: 1,
      frequency: 1,
      itemDescription: itemData0.itemDescription,
      size: itemData0.size,
      price: itemData0.unitPrice ?? 0,
      labor: itemData0.laborHours ?? 0,
      priceUnit: priceUnit,
      laborUnit: laborUnit,
      catalogNumber: itemData0.catalogNumber,
      manufacturerName: itemData0.manufacturerName,
      installationType: itemData0.installationType,
      color: itemData0.color,
      material: itemData0.material,
      finish: itemData0.finish,
      isQuotedItem: false,
    } as AssemblyItemUi;

    return assemblyItem;
  }
}
