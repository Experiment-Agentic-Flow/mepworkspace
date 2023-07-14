import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as QuantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import { catchError, concatMap, map } from 'rxjs/operators';
import { of } from 'rxjs';
import { QuantityTakeoffService } from '../../services/quantity-takeoff.service';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Injectable()
export class QuantityTakeoffManagerEffects {
  constructor(
    private actions$: Actions,
    private quantityTakeoffService: QuantityTakeoffService,
    private toastService: MepToastService,
    private translocoService: TranslocoService
  ) {}
  deleteTakeoffItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.itemDelete),
      concatMap((action) =>
        this.quantityTakeoffService.deleteTakeoffItems([action.itemId]).pipe(
          map(() => {
            this.toastService.success(
              this.translocoService.translate('quantityTakeoffFeature.deleteTakeoff.deleteSuccessful')
            );
            return QuantityTakeoffManagerAction.itemDeleteSuccess();
          }),
          catchError(() => {
            this.toastService.error(
              this.translocoService.translate('quantityTakeoffFeature.deleteTakeoff.deleteFailed')
            );
            return of(QuantityTakeoffManagerAction.itemDeleteFailed());
          })
        )
      )
    )
  );
}
