import { ProtectivedeviceDataAccessConfig } from '../../../../../libs/electricaldomain/protectivedevice/data-access/src/lib/config/protectivedevice.config';
import { environment } from '../../environments/environment';

export const protectivedeviceConfig: ProtectivedeviceDataAccessConfig = {
  production: environment.production,
  protectivedeviceLogic_URI: environment.protectivedeviceLogic_URI,
};
