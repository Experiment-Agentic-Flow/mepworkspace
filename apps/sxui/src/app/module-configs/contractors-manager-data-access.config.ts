import { ContractorsManagerDataAccessConfig } from '@hcworkspace/sxui/manage-contractors/data-access';
import { environment } from '../../environments/environment';

export const contractorsManagerDataAccessConfig: ContractorsManagerDataAccessConfig = {
  distributorUrl: environment.distributorServiceUrl,
  contractorUrl: environment.contractorServiceUrl
};
