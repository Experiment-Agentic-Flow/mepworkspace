import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { MaterialsGptHomePageFacade } from './home-page.facade';
import { Action, Store } from '@ngrx/store';
import { map, withLatestFrom } from 'rxjs/operators';
import * as HomePageActions from './home-page.actions';
import { HOME_PAGE_FEATURE_KEY, HomePageState, initialState } from './home-page.reducer';
import { StateRestoreService } from '../services/state-restore/state-restore.service';

@Injectable()
export class MaterialsGptHomePageEffects {
  constructor(
    protected actions$: Actions,
    protected homePageFacade: MaterialsGptHomePageFacade,
    protected store: Store<{ homePage: HomePageState }>,
    protected stateRestoreService: StateRestoreService
  ) {}

  ngrxOnInitEffects(): Action {
    return { type: HomePageActions.homePageEffectsInit.type };
  }

  initEffect$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HomePageActions.homePageEffectsInit),
      withLatestFrom(this.store.select(HOME_PAGE_FEATURE_KEY)),
      map(([_, currentState]) => {
        const restoredState = this.stateRestoreService.restoreState(currentState, initialState);

        return HomePageActions.updateHomePageState({ restoredState });
      })
    )
  );
}
