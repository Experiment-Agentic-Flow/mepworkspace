import { Injectable } from '@angular/core';
import { combineLatest, Observable, of, race } from 'rxjs';
import { catchError, filter, map, mapTo, switchMap, takeUntil, withLatestFrom } from 'rxjs/operators';
import { Actions, ofType } from '@ngrx/effects';
import { ScopeService } from '../scope/scope.service';
import { ScopedEffects } from '../scope/scoped.effects';
import { SearchFacade } from '../search/search.facade';
import { SearchProviderFacade } from '../providers/search-provider.facade';
import * as SearchActions from '../search/search.actions';
import * as ResultFilterActions from '../result-filter/result-filter.actions';
import { ResultFilterFacade } from './result-filter.facade';
import { SearchFilterFacade } from '../filters/search-filter.facade';
import { SearchFilterCategory } from '../../models/search-filter-category';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Injectable()
export class ResultFilterEffects extends ScopedEffects {
  constructor(
    actions$: Actions,
    scopeService: ScopeService,
    private searchFacade: SearchFacade,
    private searchFilterFacade: SearchFilterFacade,
    private resultFilterFacade: ResultFilterFacade,
    private searchProviderFacade: SearchProviderFacade
  ) {
    super(actions$, scopeService);
  }

  loadResultFilters$ = this.createScopedEffect(() =>
    this.scopeActions$
      .pipe(
        ofType(
          ResultFilterActions.loadResultFilters,
          SearchActions.loadSearchResultsSuccess,
          SearchActions.loadPagedSearchResultsSuccess
        )
      )
      .pipe(
        withLatestFrom(
          this.searchProviderFacade.selectedSearchProvider$,
          this.searchFacade.searchTerm$,
          this.searchFilterFacade.combinedSelectedFilterCategories$
        ),
        filter(([_, selectedProvider]) => !!selectedProvider.searchAdapter.resultsFilteringSupported),
        switchMap(([_, selectedProvider, searchTerm, combinedSelectedFilterCategories]) => {
          return race(
            this.scopeActions$.pipe(
              ofType(ResultFilterActions.closeResultFilterPanel),
              mapTo(ResultFilterActions.loadResultFiltersCancelled())
            ),
            selectedProvider.searchAdapter.loadResultFilters(searchTerm, combinedSelectedFilterCategories).pipe(
              map((filterCategories) => {
                return ResultFilterActions.loadResultFiltersSuccess({ filterCategories });
              }),
              catchError(() => {
                return of(ResultFilterActions.loadResultFiltersFailure());
              })
            )
          );
        }),
        catchError(() => {
          return of(ResultFilterActions.loadResultFiltersFailure());
        })
      )
  );

  /* 
    This effect not needed any more. It was added to reload result filters 
    when search text updated and result filter panel open. Now when result filter panel 
    open we can't change the search text only we can takeoff searched item 
  */
  reloadloadResultFilters$ = this.createScopedEffect(() =>
    this.scopeActions$.pipe(ofType(SearchActions.searchTermUpdated)).pipe(
      filter((action) => !!action.searchTerm),
      withLatestFrom(this.searchProviderFacade.selectedSearchProvider$, this.resultFilterFacade.isPanelOpen$),
      filter(([_, __, isPanelOpen]) => isPanelOpen),
      switchMap(([action, selectedProvider]) => {
        return race(
          this.scopeActions$.pipe(
            ofType(ResultFilterActions.closeResultFilterPanel),
            mapTo(ResultFilterActions.loadResultFiltersCancelled())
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
