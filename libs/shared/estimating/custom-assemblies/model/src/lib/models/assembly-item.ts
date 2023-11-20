export interface AssemblyItem {
  id: string;
  topazId: string;
  quantity: number;
  base: BaseType;
}

export enum BaseType { Count = 'Count', Length = 'Length' };
