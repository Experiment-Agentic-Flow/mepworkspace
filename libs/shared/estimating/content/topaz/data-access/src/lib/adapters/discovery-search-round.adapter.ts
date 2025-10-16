import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { DiscoverySearchService } from '../services/discovery-search.service';
import { SharedContentProviderTopazDiscoveryDataAccessModule } from '../shared-content-provider-topaz-discovery-data-access.module';
import {
  ContentSearchAdapter,
  PagedSearchParams,
  PagedSearchResults,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { DiscoverySearchFilter } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

@Injectable({ providedIn: SharedContentProviderTopazDiscoveryDataAccessModule })
export class DiscoverySearchRoundAdapter implements ContentSearchAdapter {
  paginationMode: 'client' | 'server' = 'server';
  filterCategoriesSupported = false;
  keywordSearchSupported = true;
  resultsFilteringSupported = true;
  searchOptions = <DiscoverySearchFilter>{
    filters: [
      {
        property: 'ContinentCode',
        values: ['EU'], // Switch to NA once that starts returning results
      },
      {
        property: 'TradeDisciplines',
        values: ['Sheet Metal'],
      },
      {
        property: 'Shape',
        values: ['Round'],
      },
    ],
  };

  constructor(
    private discoverySearchService: DiscoverySearchService,
    private toastService: MepToastService
  ) {}

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
    this.searchOptions.search = {
      mode: 'end',
      text: pagedSearchParams.searchTerm,
    };

    return this.discoverySearchService
      .search(pagedSearchParams.pageNumber, pagedSearchParams.pageSize, this.searchOptions)
      .pipe(
        map((response) => {
          const discoverySearchResults: PagedSearchResults = {
            totalCount: response.totalItems,
            data: response.items.map((item) => ({
              ...discoveryItemMapper.mapToDiscoveryItem(item, LaborUnits.TrimbleLabor),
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
