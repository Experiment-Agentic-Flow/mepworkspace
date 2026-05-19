import { BulkEditDataAccessConfig } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { environment } from '../../environments/environment';

export const bulkEditConfig: BulkEditDataAccessConfig = {
  production: environment.production,
  cableLogic_URI: environment.cableLogic_URI,
  protectiveDeviceLogic_URI: environment.protectivedeviceLogic_URI,
  loadLogic_URI: environment.loadLogic_URI
};
