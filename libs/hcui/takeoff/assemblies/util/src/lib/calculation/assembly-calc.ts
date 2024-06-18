import { AssemblyType, CalculationBaseType, ItemMeasureType } from "@hcworkspace/data-models/estimate-models";
import { AssemblyItem } from "@hcworkspace/hcui/takeoff/assemblies/model";

export const calculateLengthBasedTotalQuantity = (quantity: number, assemblyLength: number, assemblyItemFrequency: number): number => {
  return (quantity * (assemblyLength ? assemblyLength : 0)) / assemblyItemFrequency;
};

export const calculateCountBasedTotalQuantity = (quantity: number, count: number, assemblyItemFrequency: number): number => {
  return (quantity * (count ? count : 0)) / assemblyItemFrequency;
}

export const recalculateAssemblyType = (items: AssemblyItem[]): AssemblyType => {
  let countEnabled = false;
  let lengthEnabled = false;

  countEnabled = items.some((item) => item.measureType === ItemMeasureType.Count);
  lengthEnabled = items.some((item) => item.measureType === ItemMeasureType.Length);

  if (countEnabled && lengthEnabled) {
    return AssemblyType.LengthAndCount;
  }

  if (countEnabled) {
    return AssemblyType.Count;
  }
  return AssemblyType.Length;
};

export const recalculateAssemblyTypeCalculationBase = (items: AssemblyItem[]): AssemblyType => {
  let countEnabled = false;
  let lengthEnabled = false;

  countEnabled = items.some((item) => item.calculationBase === CalculationBaseType.Count);
  lengthEnabled = items.some((item) => item.calculationBase === CalculationBaseType.Length);

  if (countEnabled && lengthEnabled) {
    return AssemblyType.LengthAndCount;
  }

  if (countEnabled) {
    return AssemblyType.Count;
  }

  //Fallback to Length until the corner case with all Absolute items is resolved
  return AssemblyType.Length;
};

export const isAllAbsoluteAssembly = (items: AssemblyItem[]): boolean => {
  return items.every((item) => item.calculationBase === CalculationBaseType.Absolute);;
};
