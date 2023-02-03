import { ProjectsConfig } from '@hcworkspace/shared/platform/projects/data-access';
import { environment } from '../../environments/environment';

export const projectsConfig: ProjectsConfig = {
  connectURI: environment.connectURI,
  connectLicensesURI: '', //Not used, the license call is skipped in the resolver (compared to the shared resolver)
  extendedProjectsURI: environment.extendedProjectsURI,
};
