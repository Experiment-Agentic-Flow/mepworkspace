import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { DiscoverySearchService } from '../services/discovery-search.service';
import { SharedContentProviderTopazDiscoveryDataAccessModule } from '../shared-content-provider-topaz-discovery-data-access.module';
import {
  ContentSearchAdapter,
  PagedSearchParams,
  PagedSearchResults,
} from '@hcworkspace/shared/content-search/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { DiscoverySearchFilter } from '@hcworkspace/shared/content/provider/topaz/discovery/model';

@Injectable({ providedIn: SharedContentProviderTopazDiscoveryDataAccessModule })
export class DiscoverySearchAdapter implements ContentSearchAdapter {
  paginationMode: 'client' | 'server' = 'server';
  filterCategoriesSupported = false;
  keywordSearchSupported = true;
  resultsFilteringSupported = true;
  isSplitPriceLaborEnabled = false;
  searchOptions = <DiscoverySearchFilter>{
    filters: [],
  };

  constructor(private discoverySearchService: DiscoverySearchService, private toastService: MepToastService) {}

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
    const searchOptions = <DiscoverySearchFilter>{
      filters: [
        {
          property: 'ContinentCode',
          values: ['NA'],
        },
        {
          property: 'TradeDisciplines',
          values: ['electrical'],
        },
      ],
      search: {
        mode: 'end',
        text: pagedSearchParams.searchTerm,
      },
    };

    return this.discoverySearchService
      .search(pagedSearchParams.pageNumber, pagedSearchParams.pageSize, searchOptions)
      .pipe(
        map((response) => {
          const discoverySearchResults: PagedSearchResults = {
            totalCount: response.totalItems,
            data: response.items.map((item) => ({
              ...discoveryItemMapper.mapToDiscoveryItem(item, this.isSplitPriceLaborEnabled),
            })),
          };

          return discoverySearchResults;
        }),
        catchError((error) => {
          if (error.status === 400) {
            this.toastService.error(error.error.errors[''][0]);
          }

          return throwError(error);
        })
      );
  }
}
