import { environment } from '../../environments/environment';
import { TopazDataAccessConfig } from '@hcworkspace/hcui/content-providers/topaz-component/data-access';

export const topazDataAccessConfig: TopazDataAccessConfig = {
  topazURI: environment.topazURI,
};
