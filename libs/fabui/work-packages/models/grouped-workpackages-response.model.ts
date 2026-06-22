import { GroupedWorkPackagesData } from './grouped-workpackages-data.model';
import { PaginationMetadata } from './pagination-metadata.model';

export interface GroupedWorkPackagesResponse {
  data: GroupedWorkPackagesData[];
  pagination?: PaginationMetadata;
}
