import { Injectable } from '@angular/core';
import { of } from 'rxjs';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { Actions, ofType } from '@ngrx/effects';
import { ScopeService } from '../scope/scope.service';
import { ScopedEffects } from '../scope/scoped.effects';
import { SearchFacade } from '../search/search.facade';
import { SearchProviderFacade } from '../providers/search-provider.facade';
import * as SearchActions from '../search/search.actions';
import * as ResultFilterActions from '../result-filter/result-filter.actions';

@Injectable()
export class ResultFilterEffects extends ScopedEffects {
  constructor(
    actions$: Actions,
    scopeService: ScopeService,
    private searchFacade: SearchFacade,
    private searchProviderFacade: SearchProviderFacade
  ) {
    super(actions$, scopeService);
  }

  loadResultFilters$ = this.createScopedEffect(() =>
    this.scopeActions$.pipe(ofType(ResultFilterActions.loadResultFilters, SearchActions.searchTermUpdated)).pipe(
      withLatestFrom(this.searchProviderFacade.selectedSearchProvider$, this.searchFacade.searchTerm$),
      switchMap(([action, selectedProvider, searchTerm]) => {
        if (action.type !== SearchActions.searchTermUpdated.type || !!searchTerm) {
          return selectedProvider.searchAdapter.loadResultFilters(searchTerm).pipe(
            map((filterCategories) => {
              return ResultFilterActions.loadResultFiltersSuccess({ filterCategories });
            }),
            catchError(() => {
              return of(ResultFilterActions.loadResultFiltersFailure());
            })
          );
        } else {
          return of(ResultFilterActions.clearResultFilters());
        }
      })
    )
  );
}
