import { ProjectConfig } from '@hcworkspace/ecui/shared/projects/data-access';
import { environment } from '../../environments/environment';

export const projectConfig: ProjectConfig = {
  projectURI: environment.projectURI,
};
