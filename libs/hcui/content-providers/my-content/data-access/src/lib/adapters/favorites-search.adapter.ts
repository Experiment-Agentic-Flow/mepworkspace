import { Injectable } from "@angular/core";
import {
  ContentSearchAdapter,
  SearchFilterCategory,
    SearchParams,
  SearchResults
  } from "@hcworkspace/shared/content-search/data-access";
import { EMPTY, Observable, of} from "rxjs";
import { concatMap, filter, map, mergeMap, toArray, withLatestFrom } from "rxjs/operators";
import { Guid } from "guid-typescript";
import { FavoritesSearchService } from "../services/favorites-search.service";
import { StateService } from '../application-services/state.service';
import { FavoriteItemViewModel, FavoriteViewModel } from "@hcworkspace/data-models/estimate-models";

@Injectable({ providedIn: 'root' })
export class FavoritesSearchAdapter implements ContentSearchAdapter {
  paginationMode: 'client' | 'server' = 'client';
  filterCategoriesSupported = true;
  keywordSearchSupported = false;

  constructor(
    private favoritesSearchService: FavoritesSearchService,
    private stateService: StateService
  ) { }

  runSearchQuery(searchParams: SearchParams): Observable<SearchResults> {
    // Favorites searching is not implemented. However this is the method called when a category (favorite list) 
    // is selected, which is what loads favorite items and populates the grid
    let filterKey = null;
    
    if (searchParams?.filters?.length > 0){
      filterKey = searchParams.filters[searchParams.filters.length - 1].filterKey;
    }
   
    if (filterKey) {
      return this.favoritesSearchService.loadFavoriteItems(filterKey).pipe(
          mergeMap(r => r),
          toArray(),
          map(results => ({ data: results }) )
      );
    }

    return of({ data: [] });
  }

  loadFilterCategories(): Observable<SearchFilterCategory[]> {
    return this.favoritesSearchService.loadFavoriteLists()
    .pipe(
      withLatestFrom(this.stateService.selectedEstimate$.pipe(filter((estimate) => !!estimate))),
      map(([favoriteLists, estimate]) => {
        const filtered = favoriteLists.filter(favoriteList => favoriteList.industry === estimate.industry 
          && (!favoriteList.region || favoriteList.region === estimate.region)); 
        filtered.sort((a,b) => this.compareValues(a.isSeedData,b.isSeedData) || this.compareValues(a.sortOrder,b.sortOrder));
        const mapped = filtered.map(favoriteList => this.mapFavoriteListToFilterCategory(favoriteList));
        return mapped;
      })
    ); 
  }

  loadFilterSubCategories(filterKey: string, filterValue: any): Observable<SearchFilterCategory[]> {
    // Do not show favorite items as subcategories
    return of([]);
  }
  
  private convertToInt(value?: number) : number{
    return value ? value : 0;
  }

  private compareValues(valueA, valueB){
    const valueAAsInt = this.convertToInt(valueA);
    const valueBAsInt = this.convertToInt(valueB);
   
    if(valueAAsInt < valueBAsInt){
      return -1
    }
    if (valueAAsInt > valueBAsInt){
      return 1
    }

    return 0;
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