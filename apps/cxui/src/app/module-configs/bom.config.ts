import { BomDataAccessConfig } from '@hcworkspace/cxui/procurement-projects/data-access';
import { environment } from '../../environments/environment';

export const bomDataAccessConfig: BomDataAccessConfig = {
  contentProcurementManagerURI: environment.contentProcurementManagerURI,
};
