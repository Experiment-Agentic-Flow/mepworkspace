import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { DistributorManagementApi } from '@hcworkspace/shared/content/distributor/management/api';
import { Paginated, RelationshipResponse } from '@hcworkspace/shared/content/distributor/management/model';
import { DistributorManagementFacade } from '../+state/distributor-management.facade';

@Injectable({ providedIn: 'root' })
export class DistributorManagementApiService implements DistributorManagementApi {
  readonly loadedRelationships$: Observable<Paginated<RelationshipResponse>>;

  constructor(private distributorManagementFacade: DistributorManagementFacade) {
    this.loadedRelationships$ = this.distributorManagementFacade.relationships$;
  }

  public loadRelationships(pageNumber = 1, pageSize = 100, status?: string): void {
    this.distributorManagementFacade.loadRelationships(pageNumber, pageSize, status);
  }
}
