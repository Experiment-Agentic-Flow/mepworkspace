import { GroupedWorkPackagesData } from './grouped-workpackages-data.model';
import { PaginationMetadata } from './pagination-metadata.model';

export interface GroupedSearchWorkPackagesResponse {
  data: GroupedWorkPackagesData[];
  pagination?: PaginationMetadata;
}
