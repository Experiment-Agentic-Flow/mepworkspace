import { environment } from '../../environments/environment';
import { ProcurementListsConfig } from '@hcworkspace/hcui/procurement-lists/data-access';

export const procurementListsConfig: ProcurementListsConfig = {
  procurementListsURI: environment.procurementListsURI
};
