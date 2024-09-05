import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as QuantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import { catchError, concatMap, map, raceWith } from 'rxjs/operators';
import { of } from 'rxjs';
import { QuantityTakeoffService } from '../../services/quantity-takeoff.service';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { OriginType } from '@hcworkspace/livecount/quantity-takeoff/model';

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
        this.quantityTakeoffService.deleteTakeoffItem(action.takeoffItem).pipe(
          map((annotationTakeoffIds) => {
            return QuantityTakeoffManagerAction.itemDeleteSuccess({ annotationTakeoffIds });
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
  highlight3DObjects$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.rowSelected),
      concatMap((action) => {
        let row = action.value;
        if (row.parentId === null && (row.origin === OriginType.model3D || row.origin === OriginType.varies)) {
          return this.quantityTakeoffService.getModel3DIndicesAssociatedWithTakeoffItem(row.estimateId, row.id).pipe(
            map((value) => {
              return QuantityTakeoffManagerAction.set3DObjectsToHighlight({value});
            }),
            catchError(() => {
              return of(QuantityTakeoffManagerAction.clear3DObjectsToHighlight());
            })
          );
        } else {
          return of(QuantityTakeoffManagerAction.set3DObjectsToHighlight({value: [row.model3DItemIdIndex.idx]}));
        }
      })
    )
  );
  restoreQuantity$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.restoreQuantity),
      concatMap((_action) => {
        return this.quantityTakeoffService.restoreTakeoffQuantity(_action.restoreRequest).pipe(
          map((restoreStatus) => {
            return QuantityTakeoffManagerAction.restoreQuantitySuccess({ restoreStatus: restoreStatus });
          })
        );
      })
    )
  );
}
