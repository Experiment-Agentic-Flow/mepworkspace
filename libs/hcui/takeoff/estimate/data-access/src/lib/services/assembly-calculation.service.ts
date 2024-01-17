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
    const isLengthItem = estimateLineItem.measureType.toLowerCase() === ItemMeasureType.Length;
    const assemblyLengthOrCount = (isLengthItem ? assemblyLength : assemblyCount) ?? 0;

    if (!estimateLineItem.assemblyProperties?.itemFrequency) {
      //unsure if this existing code is the correct calculation buut left in for now for older assemblies
      return estimateLineItem.quantity * assemblyLengthOrCount;
    }

    return (assemblyLengthOrCount * (estimateLineItem.assemblyProperties?.itemQuantity ?? 1)) / estimateLineItem.assemblyProperties.itemFrequency;
  }
}
