import { AssemblyType, CalculationBaseType, ItemMeasureType } from "@hcworkspace/data-models/estimate-models";
import { AssemblyItem } from "@hcworkspace/hcui/takeoff/assemblies/model";

export const calculateLengthBasedTotalQuantity = (quantity: number, assemblyLength: number, assemblyItemFrequency: number): number => {
  return (quantity * (assemblyLength ? assemblyLength : 0)) / assemblyItemFrequency;
};

export const calculateCountBasedTotalQuantity = (quantity: number, count: number, assemblyItemFrequency: number): number => {
  return (quantity * (count ? count : 0)) / assemblyItemFrequency;
}

export const recalculateAssemblyType = (items: AssemblyItem[]): AssemblyType => {
  const countEnabled = items.some((item) => item.measureType === ItemMeasureType.Count);
  const lengthEnabled = items.some((item) => item.measureType === ItemMeasureType.Length);

  if (countEnabled && lengthEnabled) {
    return AssemblyType.LengthAndCount;
  }

  if (countEnabled) {
    return AssemblyType.Count;
  }
  
  return AssemblyType.Length;
};

//Handle the case where the assembly only contains Absolute items
export const recalculateAssemblyTypeNew = (items: AssemblyItem[]): AssemblyType => {
  const countEnabled = items.some((item) => item.calculationBaseType === CalculationBaseType.Count);
  const lengthEnabled = items.some((item) => item.calculationBaseType === CalculationBaseType.Length);

  if (countEnabled && lengthEnabled) {
    return AssemblyType.LengthAndCount;
  }

  if (countEnabled) {
    return AssemblyType.Count;
  }
  
  return AssemblyType.Length;
};
