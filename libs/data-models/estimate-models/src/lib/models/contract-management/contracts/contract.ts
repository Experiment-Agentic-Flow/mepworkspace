
import { DiscriminatorIndustry} from '@hcworkspace/data-models/estimate-models';
import { Currency } from '@hcworkspace/utils-common';
import { ContractStatus } from './contract-status';

export interface Contract {
  id: string;
  contractId: string;
  name: string;
  description: string;
  createdDate: Date;
  status: ContractStatus;
  currency: Currency;
  industry: DiscriminatorIndustry;
}
