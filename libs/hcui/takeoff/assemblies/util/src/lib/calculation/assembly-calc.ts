import { AssemblyType, ItemMeasureType } from "@hcworkspace/data-models/estimate-models";
import { AssemblyContentItem } from "@hcworkspace/hcui/takeoff/assemblies/model";

export const calculateLengthBasedTotalQuantity = (quantity: number, assemblyLength: number, assemblyItemFrequency: number): number => {
  return (quantity * (assemblyLength ? assemblyLength : 0)) / assemblyItemFrequency;
};

export const calculateCountBasedTotalQuantity = (quantity: number, count: number, assemblyItemFrequency: number): number => {
  return (quantity * (count ? count : 0)) / assemblyItemFrequency;
}

export const recalculateAssemblyType = (items: AssemblyContentItem[]): AssemblyType => {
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
