import { ProjectsConfig } from '@hcworkspace/shared/platform/projects/data-access';
import { environment } from '../../environments/environment';

export const projectsConfig: ProjectsConfig = {
  connectURI: environment.connectURI,
  connectLicensesURI: environment.connectLicensesURI,
  extendedProjectsURI: environment.extendedProjectsURI,
};
