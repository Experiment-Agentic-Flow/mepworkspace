import { environment } from '../../environments/environment';
import { HvacSpecificationsConfig } from '@hcworkspace/shared/hvac/specifications/data-access';

export const hvacSpecificationsConfig: HvacSpecificationsConfig = {
  hvacShopDataURI: environment.hvacShopDataURI,
};
