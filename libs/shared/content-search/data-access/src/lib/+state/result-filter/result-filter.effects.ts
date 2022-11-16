import { Injectable } from '@angular/core';
import { of, race } from 'rxjs';
import { catchError, filter, map, mapTo, switchMap, takeUntil, withLatestFrom } from 'rxjs/operators';
import { Actions, ofType } from '@ngrx/effects';
import { ScopeService } from '../scope/scope.service';
import { ScopedEffects } from '../scope/scoped.effects';
import { SearchFacade } from '../search/search.facade';
import { SearchProviderFacade } from '../providers/search-provider.facade';
import * as SearchActions from '../search/search.actions';
import * as ResultFilterActions from '../result-filter/result-filter.actions';
import { ResultFilterFacade } from './result-filter.facade';

@Injectable()
export class ResultFilterEffects extends ScopedEffects {
  constructor(
    actions$: Actions,
    scopeService: ScopeService,
    private searchFacade: SearchFacade,
    private resultsFilteracade: ResultFilterFacade,
    private searchProviderFacade: SearchProviderFacade
  ) {
    super(actions$, scopeService);
  }

  loadResultFilters$ = this.createScopedEffect(() =>
    this.scopeActions$.pipe(ofType(ResultFilterActions.loadResultFilters)).pipe(
      withLatestFrom(this.searchProviderFacade.selectedSearchProvider$, this.searchFacade.searchTerm$),
      switchMap(([_, selectedProvider, searchTerm]) => {
        return race(
          this.scopeActions$.pipe(
            ofType(ResultFilterActions.resultFilterPanelClosed),
            mapTo(ResultFilterActions.loadResultFiltersCancelled())
          ),
          selectedProvider.searchAdapter.loadResultFilters(searchTerm).pipe(
            map((filterCategories) => {
              return ResultFilterActions.loadResultFiltersSuccess({ filterCategories });
            }),
            catchError(() => {
              return of(ResultFilterActions.loadResultFiltersFailure());
            })
          )
        );
      })
    )
  );

  reloadloadResultFilters$ = this.createScopedEffect(() =>
    this.scopeActions$.pipe(ofType(SearchActions.searchTermUpdated)).pipe(
      filter((action) => !!action.searchTerm),
      withLatestFrom(this.searchProviderFacade.selectedSearchProvider$, this.resultsFilteracade.isPanelOpen$),
      filter(([_, __, isPanelOpen]) => isPanelOpen),
      switchMap(([action, selectedProvider]) => {
        return race(
          this.scopeActions$.pipe(
            ofType(ResultFilterActions.resultFilterPanelClosed),
            mapTo(ResultFilterActions.loadResultFiltersCancelled)
          ),
          selectedProvider.searchAdapter.loadResultFilters(action.searchTerm).pipe(
            map((filterCategories) => {
              return ResultFilterActions.loadResultFiltersSuccess({ filterCategories });
            }),
            catchError(() => {
              return of(ResultFilterActions.loadResultFiltersFailure());
            })
          )
        );
      })
    )
  );
}
