import { Category } from "./category";
import { Status } from "./status";

export interface DirectCost {
  id: string;
  category: Category;
  description: string;
  status: Status;
  creationDate?: Date;
  approvedDate?: Date;
  total?: number;
  quantity?: number;
  cost?: number;
  contractId: string;
}
