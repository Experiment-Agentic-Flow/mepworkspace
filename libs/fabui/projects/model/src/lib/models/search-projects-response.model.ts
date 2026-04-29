import { PaginationMetadata } from './pagination-metadata.model';
import { Project } from './project.model';
import { SearchCriteria } from './search-criteria.model';
import { SortField } from './sort-field.model';

export interface SearchProjectsResponse {
  data?: Project[] | null;
  search?: SearchCriteria;
  pagination?: PaginationMetadata;
  sort?: SortField[] | null;
  totalProjectCount?: number;
  totalAssembliesCount?: number;
  totalActiveProjects?: number;
  totalAvgCompletion?: number;
}
