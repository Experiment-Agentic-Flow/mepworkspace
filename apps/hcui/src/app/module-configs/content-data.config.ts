import { environment } from '../../environments/environment';
import { ContentDataConfig } from '@hcworkspace/hcui-legacy-content-data';

export const contentDataConfig: ContentDataConfig = {
  consumerURI: environment.consumerURI,
};
