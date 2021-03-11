import { switchMap, take } from 'rxjs/operators';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { catchError, map } from 'rxjs/operators';
import { EstimateLineItemService } from '../services/estimate-line-item.service';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { LogsFacade } from '@hcworkspace/logger';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class EstimateTakeoffEffects {
  constructor(
    private actions$: Actions<EstimateTakeoffActions.EstimateTakeoffActionsUnion>,
    private estimateItemService: EstimateLineItemService,
    private logsFacade: LogsFacade,
    private toastService: ToastService,
    private translocoService: TranslocoService,
  ) {}


  createEstimateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.createEstimateLineItem),
      switchMap((action) =>
        this.estimateItemService.createEstimateLineItem(action.item).pipe(
          take(1),
          map((item: EstimateLineItem) => {
            const itemDescription = item.itemDescription;
            this.toastService.success(this.translocoService.translate('estimateTakeoff.insertItem.successInsert', { itemDescription }));
            return EstimateTakeoffActions.createEstimateLineItemSuccess({ item });
          }),
          catchError(async () => {
            this.toastService.error(this.translocoService.translate('estimateTakeoff.insertItem.failedInsert'));
            return EstimateTakeoffActions.estimateTakeoffError();
          })
        )
      )
    )
  );

  deleteEstimateLineItem$ = createEffect(() =>
  this.actions$.pipe(
    ofType(EstimateTakeoffActions.deleteEstimateLineItem),
    switchMap((action) =>
      this.estimateItemService.deleteEstimateLineItem(action.itemId).pipe(
        take(1),
        map(() => {    
          //this.toastService.success(this.translocoService.translate('estimateTakeoff.insertItem.successInsert', { itemDescription }));  
          return EstimateTakeoffActions.deleteEstimateLineItemSuccess();
        }),
        catchError(async () => {
          //this.toastService.error(this.translocoService.translate('estimateTakeoff.insertItem.failedInsert'));
          return EstimateTakeoffActions.estimateTakeoffError();
        })
      )
    )
  )
);
}
