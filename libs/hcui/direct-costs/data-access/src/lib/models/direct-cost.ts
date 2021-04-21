export interface DirectCost {
  id: string;
  category: string;
  description: string;
  status: string;
  creationDate: Date;
  approvedDate?: Date;
  total: number;
  quantity?: number;
  cost?: number;
  contractId: string;
}
