import { AltItemsService } from '../services/alt-items.service';
import { ContentSearchAdapter, PagedSearchParams, PagedSearchResults } from '@hcworkspace/shared/content-search/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export class AltItemsAdapter implements ContentSearchAdapter {
  constructor(private altItemsService: AltItemsService) {}

  paginationMode: 'client' | 'server' = 'server';
  filterCategoriesSupported = false;
  keywordSearchSupported = true;
  resultsFilteringSupported = false;

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
    const result = this.altItemsService.search(pagedSearchParams.pageNumber, pagedSearchParams.pageSize).pipe(
      map((response) => {
        const altItemsResults: PagedSearchResults = {
          totalCount: response.totalItems,
          data: response.items.map((item) => ({ ...item })),
        };

        return altItemsResults;
      })
    );

    return result;
  }
}
