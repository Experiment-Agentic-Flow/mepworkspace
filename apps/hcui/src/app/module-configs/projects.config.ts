import { ProjectsConfig } from '@hcworkspace/hcui/projects/data-access';
import { environment } from '../../environments/environment';

export const projectsConfig: ProjectsConfig = {
  connectURI: environment.connectURI,
  connectLicensesURI: environment.connectLicensesURI
};
