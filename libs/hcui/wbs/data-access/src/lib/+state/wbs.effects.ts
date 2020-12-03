import { switchMap } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { WbsOrganizerService } from '../services/wbs.organizer.service';
import * as WbsActions from './wbs.actions';
import { EMPTY } from 'rxjs';

import { catchError } from 'rxjs/operators';
@Injectable()
export class WbsEffects {
  constructor(private actions$: Actions<WbsActions.WbsActionsUnion>, private organizerService: WbsOrganizerService) {}

  createCustomerForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.createCustomerForest),
      switchMap(action =>
        this.organizerService.createCustomerForest(action.payload).then(result => {
          console.log(result);
          return WbsActions.createCustomerForestSuccess(result.data);
        })
      ),
      catchError(error => {
        console.log(error);
        return EMPTY;
      })
    )
  );
}
