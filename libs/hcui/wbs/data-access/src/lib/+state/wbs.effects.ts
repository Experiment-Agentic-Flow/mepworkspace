import { WbsFacade } from './wbs.facade';
import { map, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { WbsOrganizerService } from '../services/wbs.organizer.service';
import * as WbsActions from './wbs.actions';

import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { ToastService } from '@hcworkspace/utils-common';
import { WbsService } from '../services/wbs.service';
import { of } from 'rxjs';

@Injectable()
export class WbsEffects {
  wbsReferenceTreeName = 'Work Breakdown';
  constructor(
    private actions$: Actions<WbsActions.WbsActionsUnion>,
    private organizerService: WbsOrganizerService,
    private wbsService: WbsService,
    private toastService: ToastService,
    private router: Router,
    private wbsFacade: WbsFacade
  ) {}

  WBS_CUSTOMER_KEY = 'MepWbsCustomerForest';

  createCustomerForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.createCustomerWbsForest),
      withLatestFrom(this.wbsFacade.getReferenceDataEntry(this.wbsReferenceTreeName)),
      switchMap(([action, wbsReferenceData]) =>
        this.organizerService.createCustomerForest(`${this.WBS_CUSTOMER_KEY}_${action.customerId}`,wbsReferenceData.treeId).pipe(
          map(result => {
            if (result.response.ok) {
              return WbsActions.createCustomerForestWbsSuccess({ wbsTreeResponse: result.data });
            } else {
              return WbsActions.wbsError({
                message: `Create Customer Wbs Forest request failed. Status: ${result.response.status}`,
                error: result.response.statusText
              });
            }
          })
        )
      ),
      catchError(async error => WbsActions.wbsError({ message: 'Create Customer Wbs Forest request failed!', error }))
    )
  );

  loadReferenceData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.loadWbsReferenceData),
      switchMap(_ => {
        return this.wbsService.loadReferenceData().pipe(
          map(data => {
            return WbsActions.loadWbsReferenceDataSuccess(data);
          }),
          catchError(error => of(WbsActions.wbsError({ message: 'Load Wbs Reference Data request failed!', error })))
        );
      })
    )
  );

  wbsError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(WbsActions.wbsError),
        tap(error => {
          this.toastService.error(`${error.message}: ${error.error.message}`);
          this.router.navigate(['apiError']);
        })
      ),
    { dispatch: false }
  );
}
