import { Injectable } from '@angular/core';
import { CalculationBaseType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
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
    isAssemblyItemsEnhancementsEnabled: boolean // TODOSS - maybe take this directly from a state service
  ) {
    if (isAssemblyItemsEnhancementsEnabled) {
      const calculationBase = this.getCalculationBase(estimateLineItem);

      if (calculationBase === CalculationBaseType.Absolute) {
        // The takeoff length or count doesn't influence the quantity
        return estimateLineItem.quantity;
      } else {
        const isLengthItem = calculationBase === CalculationBaseType.Length;
        const assemblyLengthOrCount = isLengthItem ? assemblyLength : assemblyCount ?? 0;
  
        if (!estimateLineItem.assemblyProperties?.itemFrequency) {
          //unsure if this existing code is the correct calculation buut left in for now for older assemblies
          return estimateLineItem.quantity * assemblyLengthOrCount;
        }
  
        return (assemblyLengthOrCount * (estimateLineItem.assemblyProperties?.itemQuantity ?? 1)) / estimateLineItem.assemblyProperties.itemFrequency;
      }
    } else {
      const isLengthItem = estimateLineItem.measureType.toLowerCase() === ItemMeasureType.Length;
      const assemblyLengthOrCount = (isLengthItem ? assemblyLength : assemblyCount) ?? 0;

      if (!estimateLineItem.assemblyProperties?.itemFrequency) {
        //unsure if this existing code is the correct calculation buut left in for now for older assemblies
        return estimateLineItem.quantity * assemblyLengthOrCount;
      }

      return (assemblyLengthOrCount * (estimateLineItem.assemblyProperties?.itemQuantity ?? 1)) / estimateLineItem.assemblyProperties.itemFrequency;
    }
  }

  getCalculationBase(assemblyItem: EstimateLineItem) : CalculationBaseType {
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
