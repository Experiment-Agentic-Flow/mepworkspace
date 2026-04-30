import { ProjectStatus } from './project-status.model';

export type ProjectsFilterValue<T extends string = string> = 'all' | T | T[];

export interface ProjectsFilterState {
  searchTerm: string;
  selectedStatus: ProjectsFilterValue<ProjectStatus>;
  selectedPriority: ProjectsFilterValue;
  selectedProjectType: ProjectsFilterValue;
  selectedDueDate: ProjectsFilterValue;
  selectedAssignedShop: ProjectsFilterValue;
  selectedCompany: ProjectsFilterValue;
  selectedTags: string[];
  sortBy: string;
}
