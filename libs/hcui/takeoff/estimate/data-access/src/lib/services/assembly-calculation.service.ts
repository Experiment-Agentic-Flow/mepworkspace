import { Injectable } from '@angular/core';
import { CalculationBaseType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { take } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AssemblyCalculationService {
  constructor() {}

  calculateTotal(
    estimateLineItem: EstimateLineItem,
    assemblyLength: number,
    assemblyCount: number,
  ) {

    const calculationBase = this.getCalculationBase(estimateLineItem);
    let isLengthItem = calculationBase === CalculationBaseType.Length;

    if (calculationBase === CalculationBaseType.Absolute) {
      // The takeoff length or count doesn't influence the quantity
      return estimateLineItem.quantity;
    } 

    const assemblyLengthOrCount = (isLengthItem ? assemblyLength : assemblyCount) ?? 0;

    if (!estimateLineItem.assemblyProperties?.itemFrequency) {
      return estimateLineItem.quantity * assemblyLengthOrCount;
    }

    return (assemblyLengthOrCount * (estimateLineItem.assemblyProperties?.itemQuantity ?? 1)) / estimateLineItem.assemblyProperties.itemFrequency;
  }

  // TODO HON-27771 should be removed and the field used directly - the fallback is 
  // also different than the other implementation (it was also like this before this method was added)
  getCalculationBase(assemblyItem: EstimateLineItem): CalculationBaseType {
    //Fallback to Length     
    let calculationBase = CalculationBaseType.Length;

    if (assemblyItem.assemblyProperties && assemblyItem.assemblyProperties.calculationBase) {
      calculationBase = assemblyItem.assemblyProperties.calculationBase;
    } else {
      if (assemblyItem.measureType === ItemMeasureType.Count) {
        calculationBase = CalculationBaseType.Count;
      }
    }

    return calculationBase;
  }
}
