import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ContentListItemsByIdsResponse } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { LIST_MANAGER_BASE_URI } from '@hcworkspace/shared/estimating/custom-assemblies/tokens';

@Injectable()
export class ContentListManagerService {
  constructor(
    @Inject(LIST_MANAGER_BASE_URI) private listManagementBaseURI,
    private httpClient: HttpClient
  ) {}

  getItemsByIds(itemIds: string[]): Observable<ContentListItemsByIdsResponse> {
    return this.httpClient.post<ContentListItemsByIdsResponse>(
      `${this.listManagementBaseURI}/contentlist/items`,
      itemIds
    );
  }
}
