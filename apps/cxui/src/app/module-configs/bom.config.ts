import { BomConfig } from '@hcworkspace/cxui/procurement-projects/data-access';
import { environment } from '../../environments/environment';

export const bomConfig: BomConfig = {
  contentProcurementManagerURI: environment.contentProcurementManagerURI,
};
