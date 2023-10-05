import { ContractorIntegrationConfig } from '@hcworkspace/shared/content/distributor/management/data-access';
import { environment } from '../../environments/environment';

export const contractorIntegrationConfig: ContractorIntegrationConfig = {
  contractorIntegrationURI: environment.contractorIntegrationURI,
};
