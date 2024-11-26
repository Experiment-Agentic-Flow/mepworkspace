import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as QuickListActions from './quick-list.actions';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { SxmobileQuickListService } from '../../services/quick-list.service';

@Injectable()
export class SxmobileQuickListEffects {
  constructor(
    protected actions$: Actions,
    protected quickListService: SxmobileQuickListService
  ) {}

  submitRequisition$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuickListActions.submitQuickList),
      switchMap(({ requisitionPayload }) => {
        return this.quickListService.submitRequisition(requisitionPayload).pipe(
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
}
