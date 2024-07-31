import { Supplier } from "./supplier";

export interface Procurement {
  estimator: string;
  projectManager: string;
  accountProjectId: string;
  internalProjectId: string;
  suppliers: Supplier[];
  erpJobCode: string;
}
