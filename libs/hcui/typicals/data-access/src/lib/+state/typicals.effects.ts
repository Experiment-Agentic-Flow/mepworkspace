import { Injectable } from '@angular/core';
import * as TypicalsActions from './typicals.actions';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, switchMap } from 'rxjs/operators';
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
              return;
            }
          })
        );
      })
    )
  );

  saveTypicalSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          TypicalsActions.createTypicalSuccess,
          TypicalsActions.editTypicalSuccess),
        map(() =>
          this.toastService.success(this.translocoService.translate('typicals.workBreakdown.savedTypicalSuccess'))
        )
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

  checkIsExistingTypical$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TypicalsActions.checkIsExistingTypical),
        switchMap(action => {
          return this.typicalsService.checkIsExistingTypical(action.typicalData).pipe(
            map((result) => {
              return TypicalsActions.isExistingTypical({ typicalItemExists: result });
            })
          );
        })
      )
  );

  getTypicalLineItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TypicalsActions.getTypicalLineItems),
      switchMap((action) => {
        return this.typicalsService.getTypicalLineItems(action.estimateId, action.typicalHeaderId).pipe(
          map((result) => {
            console.log('result', result);
            return TypicalsActions.getTypicalLineItemsSuccess({ response: result });
          })
        );
      })
    )
  );
}
