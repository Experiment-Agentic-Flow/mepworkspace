import { environment } from '../../environments/environment';
import { PicklistDataAccessConfig } from '@hcworkspace/hcui/legacy/picklist/data-access';

export const picklistDataAccessConfig: PicklistDataAccessConfig = {
  picklistURI: environment.picklistURI,
  consumerURI: environment.consumerURI,
  systemURI: environment.systemURI,
};
