import { Injectable } from '@angular/core';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { CustomAssembliesApi } from '@hcworkspace/shared/estimating/custom-assemblies-new/api';
import { ContentListManagerService } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { ContentListItem } from 'libs/shared/content/list-management/model/src/lib/content-list-item.model';
import { Observable, forkJoin, of } from 'rxjs';
@Injectable({ providedIn: 'root' })

/**
 * `CustomAssembliesApiService`
 * Implements the CustomAssembliesApi interface that provides access to projects related operations
 *
 * IMPORTANT: This class is responsible for satisfying the CustomAssembliesApi. It is not intended to be used directly.
 * Consumers should instead inject the CustomAssembliesApi abstract type
 */
export class CustomAssembliesApiService implements CustomAssembliesApi {
  constructor(private discoverySearchService: DiscoverySearchService,
    private contentListManagerService: ContentListManagerService
  ) {
  }

  getTopazItemsDetails(itemIds: string[]): Observable<DiscoveryItemResponse[]> {
    return this.discoverySearchService.getMultipleItemsDetails(itemIds);
  }

  getContentListItemsDetails(itemIds: string[]): Observable<ContentListItem[]> {
    let requests: Observable<any>[] = [];
    itemIds.forEach(itemId => {
      requests.push(this.contentListManagerService.getItem(itemId))
    });


    let contentItemResponse = requests == null || requests.length == 0 ? of([]) : forkJoin(requests);
    return contentItemResponse;
  }
}
