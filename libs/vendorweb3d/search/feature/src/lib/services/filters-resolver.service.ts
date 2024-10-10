import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { merge } from 'rxjs';
import { mapTo, take } from 'rxjs/operators';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { SearchActions } from '@hcworkspace/vendorweb3d/search/data-access';

@Injectable({
  providedIn: 'root',
})
export class FiltersResolverService {
  constructor(
    private actions$: Actions,
    private searchFacade: Vendorweb3dSearchFacade
  ) {}

  resolve() {
    this.searchFacade.loadFilters();
    const success$ = this.actions$.pipe(ofType(SearchActions.loadFiltersDataSuccess), mapTo(true));
    const error$ = this.actions$.pipe(ofType(SearchActions.loadFiltersDataFailure), mapTo(false));
    return merge(success$, error$).pipe(take(1));
  }
}
