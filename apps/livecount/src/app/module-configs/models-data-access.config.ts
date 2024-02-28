import { Models3DConfig } from '@hcworkspace/livecount/models/data-access';
import { environment } from '../../environments/environment';

export const models3DConfig: Models3DConfig = {
  psetsURI: environment.psetsURI,
  connectURI: environment.connectURI,
  model3DQuantityTakeoffURI: environment.quantityTakeoffURI,
  modelsServiceURI: environment.modelsServiceURI,
};
