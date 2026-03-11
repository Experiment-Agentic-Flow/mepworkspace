import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Vendorweb3dHomePageFacade } from './homepage.facade';
import { HomePageState, initialState } from './homepage.reducer';
import { selectHomePageState } from './homepage.selectors';
import { HomePageService } from '../services/homepage.service';
import * as HomePageActions from './homepage.actions';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { Action, Store } from '@ngrx/store';
import { StateRestoreService } from '@hcworkspace/vendorweb3d/shared/data-access';

@Injectable()
export class Vendorweb3dHomePageEffects {
  constructor(
    protected actions$: Actions,
    protected homePageFacade: Vendorweb3dHomePageFacade,
    protected homePageService: HomePageService,
    protected stateRestoreService: StateRestoreService,
    private readonly store: Store<{ homepage: HomePageState }>
  ) {}

  ngrxOnInitEffects(): Action {
    return { type: HomePageActions.homePageEffectsInit.type };
  }

  initEffect$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HomePageActions.homePageEffectsInit),
      withLatestFrom(this.store.select(selectHomePageState)),
      map(([_, currentState]) => {
        const restoredState = this.stateRestoreService.restoreState(currentState, initialState);

        return HomePageActions.updateHomePageState({ restoredState });
      })
    )
  );

  loadCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HomePageActions.loadCategories),
      switchMap(({ pageNum, pageSize, apiVer }) =>
        this.homePageService.getCategories(pageNum, pageSize, apiVer).pipe(
          map((categoriesData) => HomePageActions.loadCategoriesSuccess({ categoriesData })),
          catchError((error) => of(HomePageActions.loadCategoriesFailure({ errorMessage: error })))
        )
      )
    )
  );
}
