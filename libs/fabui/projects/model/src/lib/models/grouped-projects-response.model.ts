import { GroupedProjectsData } from './grouped-projects-data.model';
import { PaginationMetadata } from './pagination-metadata.model';

export interface GroupedProjectsResponse {
  data: GroupedProjectsData[];
  pagination?: PaginationMetadata;
}
