export interface CostAllocationItem {
  id: string;
  description: string;
  costCategory: string;
  cost: number;
  // Dynamic WBS columns will be added at runtime with AllocationStatus values
  [key: string]: string | number;
}

export enum CostCategory {
  All = 'All',
  IndirectLabor = 'IndirectLabor',
  Overhead = 'Overhead',
  Prelims = 'Prelims',
  Quotes = 'Quotes',
  SubContractor = 'SubContractor'
}

export enum AllocationStatus {
  All = 'All',
  Allocated = 'Allocated',
  PartlyAllocated = 'PartlyAllocated',
  NotAllocated = 'NotAllocated'
}

export interface CostCategoryFilterOption {
  value: string;
  text: string;
}

export interface AllocationStatusFilterOption {
  value: string;
  text: string;
}
