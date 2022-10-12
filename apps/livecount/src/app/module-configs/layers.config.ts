import { environment } from '../../environments/environment';
import { LayersConfig } from '@hcworkspace/shared/estimating/annotation-layers/data-access';

export const layersConfig: LayersConfig = {
  organizerURI: environment.organizerURI,
  environmentType: environment.envType,
  connectEcomURI: environment.connectEcomURI,
  applicationName: environment.applicationId,
};
