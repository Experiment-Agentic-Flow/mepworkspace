import { EditComponentService } from '../services/edit-component.service';
import {
  ContentSearchAdapter,
  PagedSearchParams,
  PagedSearchResults,
  ResultFilterCategory,
  SearchFilterCategory,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

export class EditComponentAdapter implements ContentSearchAdapter {
  constructor(private editComponentService: EditComponentService) {}

  paginationMode: 'client' | 'server' = 'server';
  filterCategoriesSupported = true;
  keywordSearchSupported = true;
  resultsFilteringSupported = true;

  runPagedSearchQuery(pagedSearchParams: PagedSearchParams): Observable<PagedSearchResults> {
    const result = this.editComponentService.search(pagedSearchParams.pageNumber, pagedSearchParams.pageSize).pipe(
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

  loadFilterCategories(): Observable<SearchFilterCategory[]> {
    return this.editComponentService.getDrillDownFilterData();
  }

  loadResultFilters(
    searchText: string,
    categoryFilters?: SearchFilterCategory[]
  ): Observable<Array<ResultFilterCategory>> {
    return this.editComponentService.getResultFilterData();
  }
}
