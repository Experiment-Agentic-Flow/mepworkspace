import { ProjectModel } from './project-model';
import { ProjectUser } from './project-user';

export class SaveProjectConfig {
  project: ProjectModel;
  usersToAdd: ProjectUser[];
  usersToRemove?: ProjectUser[];
  currentUserRole?: string;
  resetProject?: boolean;
}
