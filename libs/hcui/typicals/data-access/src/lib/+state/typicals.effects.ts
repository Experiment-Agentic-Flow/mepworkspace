import { Injectable } from '@angular/core';
import * as TypicalsActions from './typicals.actions';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { TypicalsService } from '../services/typicals.service';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Injectable()
export class TypicalsEffects {
  constructor(
    private actions$: Actions<TypicalsActions.TypicalsActionsUnion>,
    private typicalsService: TypicalsService,
    private translocoService: TranslocoService,
    private toastService: MepToastService
  ) {}

  createTypical$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TypicalsActions.createTypical),
      switchMap((action) => {
        return this.typicalsService.createTypical(action.typicalData).pipe(
          map((result) => {
            if (result) {
              return TypicalsActions.createTypicalSuccess({ response: result });
            } else {
              return of(TypicalsActions.createTypicalError());
            }
          }),
          catchError((error) => {
            console.error(error.message);
            return of(TypicalsActions.createTypicalError());
          })
        );
      })
    )
  );

  saveTypicalSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TypicalsActions.createTypicalSuccess, TypicalsActions.editTypicalSuccess),
        map(() => this.toastService.success(this.translocoService.translate('typicals.savedTypicalSuccess')))
      ),
    { dispatch: false }
  );

  createTypicalError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TypicalsActions.createTypicalError),
        map(() => this.toastService.error(this.translocoService.translate('typicals.savedTypicalFailed')))
      ),
    { dispatch: false }
  );

  editTypical$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TypicalsActions.editTypical),
      switchMap((action) => {
        return this.typicalsService.editTypical(action.typicalData).pipe(
          map((result) => {
            if (result) {
              return TypicalsActions.editTypicalSuccess({ response: result });
            } else {
              return;
            }
          })
        );
      })
    )
  );

  checkIsExistingTypical$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TypicalsActions.checkIsExistingTypical),
      switchMap((action) => {
        return this.typicalsService.checkIsExistingTypical(action.typicalData).pipe(
          map((result) => {
            return TypicalsActions.isExistingTypical({ typicalItemExists: result });
          })
        );
      })
    )
  );
}
