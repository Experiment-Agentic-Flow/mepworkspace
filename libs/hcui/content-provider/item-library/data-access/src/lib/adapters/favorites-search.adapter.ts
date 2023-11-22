import { Injectable } from '@angular/core';
import {
  ContentSearchAdapter,
  SearchFilterCategory,
  SearchParams,
  SearchResults,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { Observable, of } from 'rxjs';
import { filter, map, mergeMap, toArray, withLatestFrom } from 'rxjs/operators';
import { Guid } from 'guid-typescript';
import { FavoritesSearchService } from '../services/favorites-search.service';
import { StateService } from '../application-services/state.service';
import { FavoriteViewModel } from '@hcworkspace/hcui/item-manager/model';

@Injectable({ providedIn: 'root' })
export class FavoritesSearchAdapter implements ContentSearchAdapter {
  paginationMode: 'client' | 'server' = 'client';
  filterCategoriesSupported = true;
  keywordSearchSupported = false;
  resultsFilteringSupported = false;

  constructor(private favoritesSearchService: FavoritesSearchService, private stateService: StateService) {}

  runSearchQuery(searchParams: SearchParams): Observable<SearchResults> {
    // Favorites searching is not implemented. However this is the method called when a category (favorite list)
    // is selected, which is what loads favorite items and populates the grid
    let filterKey = null;

    if (searchParams?.filters?.length > 0) {
      filterKey = searchParams.filters[searchParams.filters.length - 1].filterKey;
    }

    if (filterKey) {
      return this.favoritesSearchService.loadFavoriteItems(filterKey).pipe(
        mergeMap((r) => r),
        toArray(),
        map((results) => ({ data: results }))
      );
    }

    return of({ data: [] });
  }

  loadFilterCategories(): Observable<SearchFilterCategory[]> {
    return this.favoritesSearchService.loadFavoriteLists().pipe(
      withLatestFrom(this.stateService.selectedEstimate$.pipe(filter((estimate) => !!estimate))),
      map(([favoriteLists, estimate]) => {
        const filtered = favoriteLists.filter(
          (favoriteList) =>
            favoriteList.industry === estimate.industry &&
            (!favoriteList.region || favoriteList.region === estimate.region) &&
            (!(estimate.region == 'CH') || estimate.contentLanguage == favoriteList.language)
        );
        filtered.sort(
          (a, b) => this.compareValues(a.isSeedData, b.isSeedData) || this.compareValues(a.sortOrder, b.sortOrder)
        );
        const mapped = filtered.map((favoriteList) => this.mapFavoriteListToFilterCategory(favoriteList));
        return mapped;
      })
    );
  }

  loadFilterSubCategories(filterKey: string, filterValue: any): Observable<SearchFilterCategory[]> {
      // Do not show favorite items as subcategories
      return of([]);
  }

  private compareValues(a, b) {
    const intA = Number(a);
    const intB = Number(b);

    if (intA === intB) {
      return 0;
    }

    return intA - intB;
  }

  private mapFavoriteListToFilterCategory(favoriteList: FavoriteViewModel): SearchFilterCategory {
    return {
      filterKey: favoriteList.id,
      filterHeading: favoriteList.name,
      hasChildren: false,
      id: Guid.create().toString(),
    };
  }
}
