import { switchMap, tap } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { WbsOrganizerService } from '../services/wbs.organizer.service';
import * as WbsActions from './wbs.actions';

import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { ToastService } from '@hcworkspace/utils-common';
import { WbsTreeResponse } from '../models/wbsTreeResponse';

@Injectable()
export class WbsEffects {
  constructor(
    private actions$: Actions<WbsActions.WbsActionsUnion>,
    private organizerService: WbsOrganizerService,
    private toastService: ToastService,
    private router: Router
  ) {}

  WBS_CUSTOMER_KEY = 'mepwbscustomerforest';

  createCustomerForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.createCustomerWbsForest),
      switchMap(action =>
        this.organizerService.createCustomerForest(`${this.WBS_CUSTOMER_KEY}_${action.payload}`).then(result => {
          console.log(result);
          debugger;
          if (result.response.ok) {
            return WbsActions.createCustomerForestWbsSuccess(result.data);
          } else {
            return WbsActions.wbsError({
              message: `createCustomerWbsForest request failed. Status: ${result.response.status}`,
              error: result.response.statusText
            });
          }
        })
      ),
      catchError(async error => WbsActions.wbsError({ message: 'Failed', error }))
    )
  );

  wbsError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(WbsActions.wbsError),
        tap(error => {
          this.toastService.error(`${error.payload.message}: ${error.payload.error.message}`);
          this.router.navigate(['apiError']);
        })
      ),
    { dispatch: false }
  );
}
