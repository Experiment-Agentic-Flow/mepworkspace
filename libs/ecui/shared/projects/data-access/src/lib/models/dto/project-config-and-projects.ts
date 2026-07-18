import { ProjectDto } from './project';

export interface ProjectConfigAndProjects {
  item1: {
    isDisabled: boolean;
  };

  item2: ProjectDto[];
}
