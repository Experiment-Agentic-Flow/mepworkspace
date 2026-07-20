import { Injectable } from '@angular/core';
import { CalculationBaseType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

@Injectable({
  providedIn: 'root',
})
export class AssemblyCalculationService {
  constructor() {}

  calculateTotal(estimateLineItem: EstimateLineItem, assemblyLength: number, assemblyCount: number) {
    const calculationBase = estimateLineItem.assemblyProperties.calculationBase;
    let isLengthItem = calculationBase === CalculationBaseType.Length;

    if (calculationBase === CalculationBaseType.Absolute) {
      // The takeoff length or count doesn't influence the quantity
      return estimateLineItem.quantity;
    }

    const assemblyLengthOrCount = (isLengthItem ? assemblyLength : assemblyCount) ?? 0;

    if (!estimateLineItem.assemblyProperties?.itemFrequency) {
      return estimateLineItem.quantity * assemblyLengthOrCount;
    }

    return (
      (assemblyLengthOrCount * (estimateLineItem.assemblyProperties?.itemQuantity ?? 1)) /
      estimateLineItem.assemblyProperties.itemFrequency
    );
  }
}
