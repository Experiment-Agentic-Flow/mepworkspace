import { ProjectConfig } from '@hcworkspace/ecui/projects/data-access';
import { environment } from '../../environments/environment';

export const projectConfig: ProjectConfig = {
  projectURI: environment.projectURI
};
