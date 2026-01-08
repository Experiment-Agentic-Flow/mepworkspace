import { Observable } from 'rxjs';
import { Paginated, RelationshipResponse } from '@hcworkspace/shared/content/distributor/management/model';

export abstract class DistributorManagementApi {
  abstract readonly loadedRelationships$: Observable<Paginated<RelationshipResponse>>;

  abstract loadRelationships(pageNumber?: number, pageSize?: number, status?: string): void;
}
