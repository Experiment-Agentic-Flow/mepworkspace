import { BuildingDataDataAccessConfig } from '@hcworkspace/hcui/content-provider/building-data/data-access';
import { environment } from '../../environments/environment';

export const buildingDataDataAccessConfig: BuildingDataDataAccessConfig = {
  buildingDataURI: environment.consumerURI,
};
