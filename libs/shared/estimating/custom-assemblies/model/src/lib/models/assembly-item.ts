export interface AssemblyItem {
  id: string;
  topazId: string;
  quantity: number;
  base: BaseType;
}

export type BaseType = 'Count' | 'Length';
