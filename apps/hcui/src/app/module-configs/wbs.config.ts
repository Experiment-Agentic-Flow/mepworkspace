import { WbsConfig } from '@hcworkspace/hcui/wbs/data-access';
import { environment } from '../../environments/environment';

export const wbsConfig: WbsConfig = {
  organizerURI: environment.organizerURI,
  environmentType: environment.type,
  dataReferenceURI: environment.wbsReferenceDataURI,
  connectEcomURI: environment.connectEcomURI
};
