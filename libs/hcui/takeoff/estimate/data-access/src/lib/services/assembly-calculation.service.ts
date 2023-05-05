import { Injectable } from '@angular/core';
import { ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

@Injectable({
  providedIn: 'root',
})
export class AssemblyCalculationService {
  constructor() {}

  calculateTotal(
    estimateLineItem: EstimateLineItem,
    assemblyLength: number,
    assemblyCount: number,
    isDuplicate = false
  ) {
    if (isDuplicate) {
      if (estimateLineItem.measureType.toLowerCase() === ItemMeasureType.Length) {
        return estimateLineItem.quantity * assemblyLength;
      } else {
        return estimateLineItem.quantity * assemblyCount;
      }
    }
    if (estimateLineItem.measureType.toLowerCase() === ItemMeasureType.Length) {
      return ((assemblyLength || 0) * estimateLineItem.assemblyItemQuantity) / estimateLineItem.assemblyItemFrequency;
    }
    return ((assemblyCount || 0) * estimateLineItem.assemblyItemQuantity) / estimateLineItem.assemblyItemFrequency;
  }

  calculateContentItemTotal(
    estimateLineItem: ContentItem,
    assemblyLength: number,
    assemblyCount: number,
    isDuplicate = false
  ) {
    if (isDuplicate) {
      if (estimateLineItem.measureType.toLowerCase() === ItemMeasureType.Length) {
        return estimateLineItem.quantity * assemblyLength;
      } else {
        return estimateLineItem.quantity * assemblyCount;
      }
    }
    if (estimateLineItem.measureType.toLowerCase() === ItemMeasureType.Length) {
      return ((assemblyLength || 0) * estimateLineItem.quantity) / estimateLineItem.assemblyItemFrequency;
    }
    return ((assemblyCount || 0) * estimateLineItem.quantity) / estimateLineItem.assemblyItemFrequency;
  }
}
