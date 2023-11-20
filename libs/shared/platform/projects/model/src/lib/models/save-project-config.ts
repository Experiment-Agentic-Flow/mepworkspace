import { ProjectModel } from './project-model';
import { ProjectUser } from './project-user';
import { BomModel } from "@hcworkspace/sxui/procurement-projects/model";

export class SaveProjectConfig {
  project: ProjectModel;
  usersToAdd: ProjectUser[];
  usersToRemove?: ProjectUser[];
  currentUserRole?: string;
  selectedBom?: BomModel;
}
