import { Injectable } from '@angular/core';
import { DiscoverySearchService } from '@hcworkspace/shared/estimating/content/topaz/data-access';
import { DiscoveryItemResponse } from '@hcworkspace/shared/estimating/content/topaz/model';
import { CustomAssembliesApi } from '@hcworkspace/shared/estimating/content/assembly-library/api';
import {
  ContentListManagerService,
} from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import { AssemblyResponse, ContentListItem, ContentListItemsByIdsResponse } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { Observable, map, of } from 'rxjs';
import { Signal } from '@angular/core';
import { AssembliesFacade } from '../+state/assemblies.facade';

@Injectable({ providedIn: 'root' })

/**
 * `CustomAssembliesApiService`
 * Implements the CustomAssembliesApi interface that provides access to projects related operations
 *
 * IMPORTANT: This class is responsible for satisfying the CustomAssembliesApi. It is not intended to be used directly.
 * Consumers should instead inject the CustomAssembliesApi abstract type
 */
export class CustomAssembliesApiService implements CustomAssembliesApi {
  constructor(
    private assembliesFacade: AssembliesFacade,
    private discoverySearchService: DiscoverySearchService,
    private contentListManagerService: ContentListManagerService,
  ) {}

  readonly linkedAssembly: Signal<AssemblyResponse | null | undefined> = this.assembliesFacade.linkedAssembly;
  readonly linkedAssemblyLoading: Signal<boolean> = this.assembliesFacade.linkedAssemblyLoading;

  loadAssemblyById(assemblyId: string): void {
    this.assembliesFacade.loadAssemblyById(assemblyId);
  }

  getTopazItemsDetails(itemIds: string[]): Observable<DiscoveryItemResponse[]> {
    return this.discoverySearchService.getMultipleItemsDetails(itemIds);
  }

  getContentListItemsDetails(itemIds: string[]): Observable<ContentListItem[]> {
    if (itemIds == null || itemIds.length == 0) return of([]);
    return this.contentListManagerService.getItemsByIds(itemIds).pipe(
      map((contentListItemResponse: ContentListItemsByIdsResponse) => {
        if (!contentListItemResponse || contentListItemResponse.itemCount === 0) return [];

        return contentListItemResponse.items;
      })
    );
  }
}
