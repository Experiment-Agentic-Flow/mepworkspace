import { switchMap, take } from 'rxjs/operators';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { catchError, map } from 'rxjs/operators';
import { EstimateLineItemService } from '../services/estimate-line-item.service';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { LogsFacade } from '@hcworkspace/logger';

@Injectable()
export class EstimateTakeoffEffects {
  constructor(
    private actions$: Actions<EstimateTakeoffActions.EstimateTakeoffActionsUnion>,
    private estimateItemService: EstimateLineItemService,
    private logsFacade: LogsFacade
  ) {}

  fetchLuckinsItemPrice$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.fetchLuckinsItemPrice),
      switchMap((action) =>
        this.estimateItemService.createLuckinsItemWithPrice(action.item).pipe(
          take(1),
          map((item: EstimateLineItem) => {
            return EstimateTakeoffActions.setSelectedEstimateLineItem({ item });
          }),
          catchError(async (error) => {
            this.logsFacade.saveLog(`${error.message}`, 'error');
            return EstimateTakeoffActions.estimateTakeoffError();
          })
        )
      )
    )
  );

  createEstimateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.createEstimateLineItem),
      switchMap((action) =>
        this.estimateItemService.createEstimateLineItem(action.item).pipe(
          take(1),
          map((item: EstimateLineItem) => {
            return EstimateTakeoffActions.createEstimateLineItemSuccess({ item });
          }),
          catchError(async (error) => {
            this.logsFacade.saveLog(`${error.message}`, 'error');
            return EstimateTakeoffActions.createEstimateLineItemError();
          })
        )
      )
    )
  );
}
