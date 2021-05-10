
import { ContractStatus } from './contract-status';

export interface Contract {
  id: string;
  name: string;
  description: string;
  creationDate: Date;
  status: ContractStatus;
}
