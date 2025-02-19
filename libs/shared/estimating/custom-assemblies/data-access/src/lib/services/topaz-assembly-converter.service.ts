import { Injectable } from "@angular/core";
import { CalculationBaseType } from "@hcworkspace/data-models/estimate-models";
import { ItemSourceType, MeasureType } from "@hcworkspace/shared/estimating/custom-assemblies/model";
import { Guid } from "guid-typescript";

@Injectable()
export class TopazAssemblyItemConverterService {
  constructor() {}

   convert(item: any){
    return this.convertFromTopazAssemblyToToAssemblyItem(item);
   }

   private convertFromTopazAssemblyToToAssemblyItem(item: any) {
     let assemblyItem = {
      id: Guid.create().toString(), //Temporary id to be replaced by the backend (it is required to make edit individual items on the grid)
      sourceId: item.itemId,
      source: ItemSourceType.Topaz,
      calculationBase: item.assemblyItemCalculationBase,
       //Used to display proper icon in the grid
      measureType:
        item.measureType.toLowerCase() === MeasureType.Count.toLowerCase() ? MeasureType.Count : MeasureType.Length, 

      quantity: item.quantity,
      frequency: item.assemblyItemFrequency,
      itemDescription: item.itemDescription,
      size: item.size,
      price: item.netPrice ?? 0,
      labor: item.laborHours ?? 0,
      priceUnit: item.unitPrice ?? 0,
      laborUnit: item.laborQuantity ?? 0,
      catalogNumber: item.catalogNumber,
      manufacturerName: item.manufacturerName,
      installationType: item.installationType,
      color: item.color,
      material: item.materialName,
      finish: item.finish,
    };

    return assemblyItem;
  }

}