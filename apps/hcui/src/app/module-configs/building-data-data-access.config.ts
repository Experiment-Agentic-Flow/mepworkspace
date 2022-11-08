import { BuildingDataDataAccessConfig } from '@hcworkspace/hcui/content-providers/building-data/data-access';
import { environment } from '../../environments/environment';

export const buildingDataDataAccessConfig: BuildingDataDataAccessConfig = {
  buildingDataURI: environment.consumerURI,
};
