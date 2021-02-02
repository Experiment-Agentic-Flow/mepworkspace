import { SitesConfig } from '@hcworkspace/shared/sites/data-access' 
import { environment } from '../../environments/environment';

export const sitesConfig: SitesConfig = {
  sitesURI: environment.sitesURI
};
