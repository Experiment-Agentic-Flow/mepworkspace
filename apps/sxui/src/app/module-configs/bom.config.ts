import { BomConfig } from '@hcworkspace/sxui/procurement-projects/data-access';
import { environment } from '../../environments/environment';

export const bomConfig: BomConfig = {
  contentProcurementManagerURI: environment.contentProcurementManagerURI,
  contentProcurementManagerSignalrURI: environment.contentProcurementManagerSignalrURI
};
