import { concatMap, withLatestFrom } from 'rxjs/operators';
import { catchError, map } from 'rxjs/operators';
import { EstimateLineItemService } from '../services/estimate-line-item.service';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';

@Injectable()
export class EstimateTakeoffEffects {
  constructor(
    private actions$: Actions<EstimateTakeoffActions.EstimateTakeoffActionsUnion>,
    private estimateItemService: EstimateLineItemService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private toastService: ToastService,
    private translocoService: TranslocoService
  ) { }

  createEstimateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.createEstimateLineItem),
      concatMap((action) =>
        this.estimateItemService.createEstimateLineItem(action.item).pipe(
          map((item) => {
            const itemDescription = item.itemDescription;
            this.toastService.success(
              this.translocoService.translate('estimateTakeoff.insertItem.successInsert', { itemDescription })
            );
            return EstimateTakeoffActions.createEstimateLineItemSuccess({ item })
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('estimateTakeoff.insertItem.failedInsert'));
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        ),
      ),
    )
  );

  takeoffQuantityChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.takeoffQuantityChanged),
      withLatestFrom(this.estimateTakeoffFacade.getSelectedEstimateLineItem$),
      concatMap(([action, selectedEstimateLineItem]) =>
        this.estimateItemService.calculateAssemblyPriceLabor(action.quantity, selectedEstimateLineItem).pipe(
          map((response) => {
            return EstimateTakeoffActions.takeoffQuantityChangedCalculationSuccess({ response: response });
          }),
          catchError(() => {
            this.toastService.error('Unable to calculate assembly totals'); // Translation required
            return of(EstimateTakeoffActions.takeoffQuantityChangedCalculationFailed());
          })
        ),
      ),
    )
  );
}