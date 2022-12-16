import { Injectable } from "@angular/core";
import {
  ContentSearchAdapter,
  SearchFilterCategory,
    SearchParams,
  SearchResults
  } from "@hcworkspace/shared/content-search/data-access";
import { Observable} from "rxjs";
import { map, mergeMap, toArray } from "rxjs/operators";
import { Guid } from "guid-typescript";
import { ItemLibrarySearchService } from "../services/item-library-search.service";
import { FolderViewModel } from "../models/folder-view.model";

@Injectable({ providedIn: 'root' })
export class ItemLibrarySearchAdapter implements ContentSearchAdapter {
  paginationMode: 'client' | 'server' = 'client';
  filterCategoriesSupported = true;
  keywordSearchSupported = true;
  resultsFilteringSupported = false;
  contentFilters = [];

  constructor(private itemLibrarySearchService: ItemLibrarySearchService) { }

  runSearchQuery(searchParams: SearchParams): Observable<SearchResults> {
    let filterKey = null;

    if (searchParams?.filters?.length > 0){
      filterKey = searchParams.filters[searchParams.filters.length - 1].filterKey;
    }

    return this.itemLibrarySearchService.search(searchParams.searchTerm,filterKey).pipe(
        mergeMap(r => r),
        toArray(),
        map(results => ({ data: results}))
    );
  }

  loadFilterCategories(): Observable<SearchFilterCategory[]> {
    return this.itemLibrarySearchService.getChildFolders()
    .pipe(
      map(childFolders => {
        const mapped = childFolders.map(folder =>
          this.mapFolderToFilterCategory(folder)
        )
        return mapped;
      })
    );
  }

  loadFilterSubCategories(filterKey: string, filterValue: any): Observable<SearchFilterCategory[]> {
    return this.itemLibrarySearchService.getChildFolders(filterKey)
    .pipe(
      map(childFolders => {
        const mapped = childFolders.map(folder =>
          this.mapFolderToFilterCategory(folder)
        )
        return mapped;
      })
    );
  }

  private mapFolderToFilterCategory(folder: FolderViewModel): SearchFilterCategory {
    return {
      filterKey: folder.id,
      filterHeading: folder.name,
      hasChildren: !folder.isItemList,
      id: Guid.create().toString()
    };
  }
}
