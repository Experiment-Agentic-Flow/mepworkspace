import { Injectable } from '@angular/core';
import { ContentListManagementService } from '@hcworkspace/shared/content/list-management/data-access';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import {
  ContentSearchAdapter,
  SearchFilterCategory,
  SearchParams,
  SearchResults,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { Guid } from 'guid-typescript';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ListManagementSearchAdapter implements ContentSearchAdapter {
  paginationMode: 'client' | 'server' = 'client';
  filterCategoriesSupported = true;
  keywordSearchSupported = false;
  resultsFilteringSupported = false;
  categorySearchLevel: 'leaf' | 'all' = 'all';

  constructor(private contentListManagementService: ContentListManagementService, private listCategories: string[], private sourceFilters: string[]) {}

  runSearchQuery(searchParams: SearchParams): Observable<SearchResults> {
    const leafCategoryFilter = searchParams.filters.pop();
    const listId = leafCategoryFilter.filterKey;

    return this.contentListManagementService
      .loadListItems(listId, this.sourceFilters)
      .pipe(map((items) => ({ data: [...items] } as SearchResults)));
  }

  loadFilterCategories(): Observable<SearchFilterCategory[]> {
    return this.contentListManagementService
      .loadLists(this.listCategories)
      .pipe(map((lists) => this.mapToSearchFilterCategories(lists)));
  }

  loadFilterSubCategories(filterKey: string, filterValue: any): Observable<SearchFilterCategory[]> {
    return this.contentListManagementService
      .loadLists(this.listCategories, filterKey)
      .pipe(map((lists) => this.mapToSearchFilterCategories(lists)));
  }

  private mapToSearchFilterCategories(contentLists: ContentList[]): SearchFilterCategory[] {
    return contentLists.map(
      (list) =>
        ({
          id: Guid.create().toString(),
          filterKey: list.id,
          filterHeading: list.description,
          hasChildren: list.hasChildren,
        } as SearchFilterCategory)
    );
  }
}
