import { Injectable } from '@angular/core';
import { DiscoverySearchService } from '@hcworkspace/shared/estimating/content/topaz/data-access';
import { DiscoveryItemResponse } from '@hcworkspace/shared/estimating/content/topaz/model';
import { CustomAssembliesApi } from '@hcworkspace/shared/estimating/content/assembly-library/api';
import {
  AiDesignationsFacade,
  ContentListManagerService,
} from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import { ContentListItem, ContentListItemsByIdsResponse } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { Observable, map, of } from 'rxjs';

@Injectable({ providedIn: 'root' })

/**
 * `CustomAssembliesApiService`
 * Implements the CustomAssembliesApi interface that provides access to projects related operations
 *
 * IMPORTANT: This class is responsible for satisfying the CustomAssembliesApi. It is not intended to be used directly.
 * Consumers should instead inject the CustomAssembliesApi abstract type
 */
export class CustomAssembliesApiService implements CustomAssembliesApi {
  readonly aiDesignationsSelectedDrawing$ = this.aiDesignationsFacade.aiSelectedDrawing$;
  readonly aiDesignationsSelectedDrawing = this.aiDesignationsFacade.aiSelectedDrawing;

  constructor(
    private discoverySearchService: DiscoverySearchService,
    private contentListManagerService: ContentListManagerService,
    private aiDesignationsFacade: AiDesignationsFacade
  ) {}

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

  onShowHideAISChedulesPreviewPanelClicked(): void {
    this.aiDesignationsFacade.onShowHideAISChedulesPreviewPanelClicked();
  }
}
