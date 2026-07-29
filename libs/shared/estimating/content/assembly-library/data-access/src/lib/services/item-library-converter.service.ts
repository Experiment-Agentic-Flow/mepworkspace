import { Injectable } from '@angular/core';
import { CalculationBaseType } from '@hcworkspace/data-models/estimate-models';
import {
  AssemblyItemUi,
  ItemSourceType,
  MeasureType,
} from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { Guid } from 'guid-typescript';

@Injectable()
export class ItemLibraryConverterService {
  constructor() {}

  convert(item: any) {
    return this.convertFromItemLibraryItemToAssemblyItem(item);
  }

  private convertFromItemLibraryItemToAssemblyItem(item: any) {
    let itemData0 = item.data[0];

    let priceUnit = 1;
    if (itemData0.itemProps.priceQuantity) {
      priceUnit = itemData0.itemProps.priceQuantity;
    } else if (itemData0.itemProps.laborQuantity) {
      priceUnit = itemData0.itemProps.laborQuantity;
    }
    let laborUnit = 1;
    if (itemData0.itemProps.laborQuantity) {
      laborUnit = itemData0.itemProps.laborQuantity;
    } else if (itemData0.itemProps.priceQuantity) {
      laborUnit = itemData0.itemProps.priceQuantity;
    }

    let assemblyItem = {
      id: Guid.create().toString(), //Temporary id to be replaced by the backend (it is required to make edit individual items on the grid)
      sourceId: itemData0.id,
      source: ItemSourceType.ContentListManager,
      calculationBase:
        itemData0.itemProps.measureType.toLowerCase() === MeasureType.Length.toLowerCase()
          ? CalculationBaseType.Length
          : CalculationBaseType.Count, // The measureType from CustomLibrary is always in lowercase
      //Used to display the proper icon in the grid
      measureType:
        itemData0.itemProps.measureType?.toLowerCase() === MeasureType.Length.toLowerCase()
          ? MeasureType.Length
          : MeasureType.Count,
      quantity: 1,
      frequency: 1,
      itemDescription: itemData0.description,
      size: itemData0.itemProps.size,
      price: itemData0.itemProps.unitPrice ?? 0,
      labor: itemData0.itemProps.laborHours ?? 0,
      priceUnit: priceUnit,
      laborUnit: laborUnit,
      catalogNumber: itemData0.itemProps.catalogNumber,
      manufacturerName: itemData0.itemProps.manufacturer,
      installationType: null,
      color: null,
      material: itemData0.itemProps.material,
      finish: null,
      isQuotedItem: false,
    } as AssemblyItemUi;

    return assemblyItem;
  }
}
