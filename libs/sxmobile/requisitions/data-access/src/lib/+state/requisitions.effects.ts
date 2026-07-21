import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as RequisitionsActions from './requisitions.actions';
import { catchError, concatMap, map, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { SxmobileRequisitionsService } from '../services/requisitions.service';
import { Paginated, RequisitionDetails } from '@hcworkspace/sxmobile/requisitions/model';
import { Action, Store } from '@ngrx/store';
import { StateRestoreService } from '@hcworkspace/sxmobile/shared/data-access';
import {
  initialState,
  REQUISITIONS_FEATURE_KEY,
  SxmobileRequisitionsState,
} from '@hcworkspace/sxmobile/requisitions/data-access';
import { getRequisitionsState } from './requisitions.selectors';

const emptyRequisitionResponse = {
  items: [],
  itemCount: 0,
  totalPages: 0,
  totalItems: 0,
  pageNumber: 1,
  pageSize: 25,
} as Paginated<RequisitionDetails>;

@Injectable()
export class SxmobileRequisitionsEffects {
  constructor(
    protected actions$: Actions,
    protected requisitionsService: SxmobileRequisitionsService,
    protected stateRestoreService: StateRestoreService,
    private readonly store: Store<{ [REQUISITIONS_FEATURE_KEY]: SxmobileRequisitionsState }>
  ) {}

  ngrxOnInitEffects(): Action {
    return { type: RequisitionsActions.requisitionStateUpdateInit.type };
  }

  initStateUpdate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RequisitionsActions.requisitionStateUpdateInit),
      withLatestFrom(this.store.select(getRequisitionsState)),
      map(([_, currentState]) => {
        const restoredState = this.stateRestoreService.restoreState(currentState, initialState);

        return RequisitionsActions.updateRequisitionsState({ restoredState });
      })
    )
  );

  loadRequisitions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RequisitionsActions.loadRequisitions),
      concatMap((action) => {
        return this.requisitionsService
          .getRequisitions(action.pageNumber, action.pageSize, action.status, action.projectId)
          .pipe(
            map((response) => {
              if (response.status === 204) {
                return RequisitionsActions.loadRequisitionsSuccess({
                  requisitions: {
                    ...emptyRequisitionResponse,
                  },
                });
              }
              return RequisitionsActions.loadRequisitionsSuccess({ requisitions: response.body });
            }),
            catchError((error) => {
              return of(
                RequisitionsActions.loadRequisitionsFailure({
                  errorMessage: error,
                })
              );
            })
          );
      })
    )
  );

  loadRequisitionById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RequisitionsActions.loadRequisitionById),
      concatMap((action) => {
        return this.requisitionsService.getRequisitionById(action.id).pipe(
          map((response) => {
            if (response.status === 204) {
              return RequisitionsActions.loadRequisitionByIdSuccess({
                requisition: null,
              });
            }
            return RequisitionsActions.loadRequisitionByIdSuccess({ requisition: response.body });
          }),
          catchError((error) => {
            return of(
              RequisitionsActions.loadRequisitionByIdFailure({
                errorMessage: error,
              })
            );
          })
        );
      })
    )
  );
}
