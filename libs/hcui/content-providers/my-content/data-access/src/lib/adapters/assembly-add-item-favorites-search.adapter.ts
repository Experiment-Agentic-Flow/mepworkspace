import { Injectable } from '@angular/core';
import { SearchParams, SearchResults } from '@hcworkspace/shared/content-search/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { FavoritesSearchService } from '../services/favorites-search.service';
import { StateService } from '../application-services/state.service';
import { FavoritesSearchAdapter } from './favorites-search.adapter';
import { Catalog, FavoriteItemViewModel } from '@hcworkspace/data-models/estimate-models';

@Injectable({ providedIn: 'root' })
export class AssemblyAddItemFavoritesSearchAdaper extends FavoritesSearchAdapter {
  constructor(favoritesSearchService: FavoritesSearchService, stateService: StateService) {
    super(favoritesSearchService, stateService);
  }

  runSearchQuery(searchParams: SearchParams): Observable<SearchResults> {
    return super.runSearchQuery(searchParams).pipe(
      map((searchResults) => ({
        data: searchResults.data.filter(
          (searchResult: FavoriteItemViewModel) => searchResult.source !== Catalog.Assemblies
        ),
      }))
    );
  }
}
