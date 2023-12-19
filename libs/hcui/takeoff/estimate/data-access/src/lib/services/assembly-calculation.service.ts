import { Injectable } from '@angular/core';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

@Injectable({
  providedIn: 'root',
})
export class AssemblyCalculationService {
  constructor() {}

  calculateTotal(
    estimateLineItem: EstimateLineItem,
    assemblyLength: number,
    assemblyCount: number
  ) {

    if (!estimateLineItem.assemblyProperties.assemblyItemFrequency){
      //unsure if this existing code is the correct calculation buut left in for now for older assemblies
      if (estimateLineItem.measureType.toLowerCase() === ItemMeasureType.Length) {
        return estimateLineItem.quantity * assemblyLength;
      } else {
        return estimateLineItem.quantity * assemblyCount;
      }
    }

    if (estimateLineItem.measureType.toLowerCase() === ItemMeasureType.Length) {
      return ((assemblyLength || 0) * estimateLineItem.assemblyProperties.assemblyItemQuantity) / estimateLineItem.assemblyProperties.assemblyItemFrequency;
    }
    return ((assemblyCount || 0) * estimateLineItem.assemblyProperties.assemblyItemQuantity) / estimateLineItem.assemblyProperties.assemblyItemFrequency;
  }
}
