import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as QuickListActions from './quick-list.actions';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { SxmobileRequisitionsService } from '@hcworkspace/sxmobile/requisitions/data-access';
import { StateRestoreService } from '../../services/state-restore.service';
import { Action, Store } from '@ngrx/store';
import { initialState, QUICK_LIST_FEATURE_KEY, SxmobileQuickListState } from './quick-list.reducer';
import { getQuickListState } from './quick-list.selectors';

@Injectable()
export class SxmobileQuickListEffects {
  constructor(
    protected actions$: Actions,
    protected requisitionService: SxmobileRequisitionsService,
    protected stateRestoreService: StateRestoreService,
    private store: Store<{ [QUICK_LIST_FEATURE_KEY]: SxmobileQuickListState }>
  ) {}

  ngrxOnInitEffects(): Action {
    return { type: QuickListActions.quickListStateUpdateInit.type };
  }

  submitRequisition$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuickListActions.submitQuickList),
      switchMap(({ requisitionPayload }) => {
        return this.requisitionService.submitRequisition(requisitionPayload).pipe(
          map(() => {
            return QuickListActions.submitQuickListSuccess({ projectId: requisitionPayload.projectId });
          }),
          catchError((error) => {
            return of(
              QuickListActions.submitQuickListFailure({
                errorMessage: error,
              })
            );
          })
        );
      })
    )
  );

  initStateUpdate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuickListActions.quickListStateUpdateInit),
      withLatestFrom(this.store.select(getQuickListState)),
      map(([_, currentState]) => {
        const restoredState = this.stateRestoreService.restoreState(currentState, initialState);
        return QuickListActions.updateQuickListState({ restoredState });
      })
    )
  );
}
