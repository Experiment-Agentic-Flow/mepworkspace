
import { ContractStatus } from './contract-status';

export interface Contract {
  id: string;
  contractId: string;
  name: string;
  description: string;
  createdDate: Date;
  status: ContractStatus;
}
