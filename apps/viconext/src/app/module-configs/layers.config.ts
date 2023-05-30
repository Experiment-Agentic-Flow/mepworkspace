import { environment } from '../../environments/environment';
import { LayersConfig } from '@hcworkspace/shared/estimating/annotation-layers/data-access';

export const layersConfig = {
  organizerURI:'' ,//environment.organizerURI,
  environmentType: environment.type,
  connectEcomURI:'', //environment.connectEcomURI,
  applicationName: '',//environment.applicationId,
};
