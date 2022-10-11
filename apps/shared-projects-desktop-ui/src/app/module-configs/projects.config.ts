import { ProjectsConfig } from '@hcworkspace/shared/projects/data-access';
import { environment } from '../../environments/environment';

export const projectsConfig: ProjectsConfig = {
  connectURI: environment.connectURI,
  connectLicensesURI: "", //TODO
  extendedProjectsURI: environment.extendedProjectsURI
};
