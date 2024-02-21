export interface AssemblyItem {
  id: string;
  topazId: string;
  quantity: number;
  base: CalculationBaseType;
}

export enum CalculationBaseType { Count = 'Count', Length = 'Length' };
