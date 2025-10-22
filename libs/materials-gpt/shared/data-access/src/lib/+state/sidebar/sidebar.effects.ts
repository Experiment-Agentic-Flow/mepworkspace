import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, withLatestFrom } from 'rxjs/operators';
import { initialState, SIDEBAR_FEATURE_KEY, SidebarState } from './sidebar.reducer';
import * as SidebarActions from './sidebar.actions';
import { Action, Store } from '@ngrx/store';
import { StateRestoreService } from '../../services/state-restore/state-restore.service';

@Injectable()
export class SidebarEffects {
  constructor(
    protected actions$: Actions,
    protected stateRestoreService: StateRestoreService,
    private store: Store<{ sidebar: SidebarState }>
  ) {}

  ngrxOnInitEffects(): Action {
    return { type: SidebarActions.sidebarEffectsInit.type };
  }

  initEffect$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SidebarActions.sidebarEffectsInit),
      withLatestFrom(this.store.select(SIDEBAR_FEATURE_KEY)),
      map(([_, currentState]) => {
        const restoredState = this.stateRestoreService.restoreState(currentState, initialState);

        return SidebarActions.updateSidebarState({ restoredState });
      })
    )
  );
}
