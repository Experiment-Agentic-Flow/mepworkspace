import { Injectable } from '@angular/core';
import { SearchParams, SearchResults } from '@hcworkspace/shared/content/unified-search/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { FavoritesSearchService } from '../services/favorites-search.service';
import { StateService } from '../application-services/state.service';
import { FavoritesSearchAdapter } from './favorites-search.adapter';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { FavoriteItemViewModel } from '@hcworkspace/hcui/item-manager/model';
import { ContentListManagementService } from '@hcworkspace/shared/content/list-management/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable({ providedIn: 'root' })
export class AssemblyFavoritesSearchAdapter extends FavoritesSearchAdapter {
  constructor(
    contentListManagementService: ContentListManagementService,
    favoritesSearchService: FavoritesSearchService,
    stateService: StateService,
    licenseFacade: LicenseFacade
  ) {
    super(contentListManagementService, favoritesSearchService, stateService, licenseFacade);
  }

  runSearchQuery(searchParams: SearchParams): Observable<SearchResults> {
    return super.runSearchQuery(searchParams).pipe(
      map((searchResults) => ({
        data: searchResults.data.filter(
          (searchResult: FavoriteItemViewModel) =>
            searchResult.source !== Catalog.Assemblies && searchResult.source !== Catalog.AssemblyLibrary
        ),
      }))
    );
  }
}
