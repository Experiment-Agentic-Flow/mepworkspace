
import { ContractsDataAccessConfig } from '@hcworkspace/hcui/contracts/data-access';
import { environment } from '../../environments/environment';

export const contractsConfig: ContractsDataAccessConfig = {
  contractsURI: environment.contractsURI
};