import { Injectable } from "@angular/core";
import {
  ContentSearchAdapter,
  SearchFilterCategory,
    SearchParams,
  SearchResults
  } from "@hcworkspace/shared/content-search/data-access";
import { EMPTY, Observable} from "rxjs";
import { concatMap, filter, map, mergeMap, toArray, withLatestFrom } from "rxjs/operators";
import { Guid } from "guid-typescript";
import { FavoritesSearchService } from "../services/favorites-search.service";
import { StateService } from '../application-services/state.service';
import { FavoriteViewModel } from "@hcworkspace/data-models/estimate-models";

@Injectable({ providedIn: 'root' })
export class FavoritesSearchAdapter implements ContentSearchAdapter {
  paginationMode: 'client' | 'server' = 'client';
  filterCategoriesSupported = true;

  constructor(
    private favoritesSearchService: FavoritesSearchService,
    private stateService: StateService
  ) { }

  loadFilterCategories(): Observable<SearchFilterCategory[]> {
    return this.favoritesSearchService.loadFavoriteLists()
    .pipe(
      withLatestFrom(this.stateService.selectedEstimate$.pipe(filter((estimate) => !!estimate))),
      map(([favoriteLists, estimate]) => {
        const filtered = favoriteLists.filter(favoriteList => favoriteList.industry === estimate.industry); 
        const mapped = filtered.map(favoriteList => this.mapFavoriteListToFilterCategory(favoriteList));
        return mapped;
      })
    ); 
  }

  // Not implemented yet
  runSearchQuery(searchParams: SearchParams): Observable<SearchResults> {
    return EMPTY;
  }

  // Not implemented yet
  loadFilterSubCategories(filterKey: string, filterValue: any): Observable<SearchFilterCategory[]> {
    return EMPTY;
  }

  private mapFavoriteListToFilterCategory(favoriteList: FavoriteViewModel): SearchFilterCategory {
    return {
      filterKey: favoriteList.id,
      filterHeading: favoriteList.name,
      hasChildren: false,
      id: Guid.create().toString()
    };
  }
}
