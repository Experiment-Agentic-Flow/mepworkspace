import { ContractorsManagerDataAccessConfig } from '@hcworkspace/sxui/manage-contractors/data-access';
import { environment } from '../../environments/environment';

export const contractorsManagerDataAccessConfig: ContractorsManagerDataAccessConfig = {
  relationshipsManagerUrl: environment.relationshipsManagerUrl,
  distributorUrl: environment.distributorServiceUrl,
  contractorUrl: environment.contractorServiceUrl
};
