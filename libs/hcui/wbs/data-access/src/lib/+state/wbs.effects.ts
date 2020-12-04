import { switchMap, tap } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { WbsOrganizerService } from '../services/wbs.organizer.service';
import * as WbsActions from './wbs.actions';

import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { ToastService } from '@hcworkspace/utils-common';

@Injectable()
export class WbsEffects {
  constructor(
    private actions$: Actions<WbsActions.WbsActionsUnion>,
    private organizerService: WbsOrganizerService,
    private toastService: ToastService,
    private router: Router
  ) {}

  createCustomerForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.createCustomerForest),
      switchMap(action =>
        this.organizerService.createCustomerForest(action.payload).then(result => {
          console.log(result);
          return WbsActions.createCustomerForestSuccess(result.data);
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
          debugger;
          this.toastService.error(`${error.payload.message}: ${error.payload.error.message}`);
          this.router.navigate(['apiError']);
        })
      ),
    { dispatch: false }
  );
}
