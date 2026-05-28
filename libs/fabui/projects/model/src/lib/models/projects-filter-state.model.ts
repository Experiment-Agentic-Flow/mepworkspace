import { ProjectStatus } from './project-status.model';

export type ProjectsFilterValue<T extends string = string> = 'all' | T | T[];

export interface ProjectsFilterState {
  searchTerm: string;
  selectedStatus: ProjectsFilterValue<ProjectStatus>;
  selectedProjectType: ProjectsFilterValue;
  selectedDueDate: ProjectsFilterValue;
  selectedAssignedShop: ProjectsFilterValue;
  selectedGeneralContractor: ProjectsFilterValue;
  selectedTags: string[];
  sortBy: string;
}
