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
      source: ItemSourceType.Topaz,
      calculationBase: item.assemblyItemCalculationBase,
       //Used to display proper icon in the grid
      measureType:
        item.measureType.toLowerCase() === MeasureType.Count.toLowerCase() ? MeasureType.Count : MeasureType.Length, 

      quantity: item.quantity,
      frequency: item.assemblyItemFrequency,
      itemDescription: item.itemDescription,
      size: item.size,
      price: this.calculateUnitPrice(item.quantity, item.unitPrice, priceUnit),
      labor: this.calculateLaborHours(item.quantity, item.laborHours, laborUnit),
      priceUnit: priceUnit,
      laborUnit: laborUnit,
      catalogNumber: item.catalogNumber,
      manufacturerName: item.manufacturerName,
      installationType: item.installationType,
      color: item.color,
      material: item.materialName,
      finish: item.finish,
    };

    return assemblyItem;
  }

  private calculateUnitPrice(quantity, unitPrice, priceQuantity){
    if (quantity === 0 || priceQuantity === 0 || unitPrice === 0) {
      return 0;
    }

    return (unitPrice / priceQuantity);
  }

  private calculateLaborHours(quantity, laborHours, laborQuantity){
    if (quantity === 0 || laborQuantity === 0 || laborHours === 0) {
      return 0;
    }

    return  (laborHours / laborQuantity);
  }

}