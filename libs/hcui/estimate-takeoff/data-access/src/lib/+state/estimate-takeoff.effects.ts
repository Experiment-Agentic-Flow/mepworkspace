import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { catchError, exhaustMap, map } from 'rxjs/operators';
import { EstimateLineItemService } from '../services/estimate-line-item.service';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { LogsFacade } from '@hcworkspace/logger';
import { of } from 'rxjs';

@Injectable()
export class EstimateTakeoffEffects {
  constructor(
    private actions$: Actions<EstimateTakeoffActions.EstimateTakeoffActionsUnion>,
    private estimateItemService: EstimateLineItemService,
    private logsFacade: LogsFacade
  ) {}

  addEstimateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.addEstimateLineItem),
      exhaustMap(action =>
        this.estimateItemService.addItem(action.estimateLineItem).pipe(
          map((result: EstimateLineItem) => {
            if (result && result.id) {
              return EstimateTakeoffActions.addEstimateLineItemSuccess({ isItemAdded: true });
            } else {
              throw new Error('There was a server error and takeoff item result is not valid.');
            }
          }),
          catchError(error => {
            this.logsFacade.saveLog(`${error.message}`, 'error');
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        )
      )
    )
  );
}
