import { environment } from '../../environments/environment';
import { LayersConfig } from '@hcworkspace/shared/estimating/annotation-layers/data-access';

export const layersConfig = {
  organizerURI:'' ,
  environmentType: environment.type,
  connectEcomURI:'',
  applicationName: environment.applicationId,
};
