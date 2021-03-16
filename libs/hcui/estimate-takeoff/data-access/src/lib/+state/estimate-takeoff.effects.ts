import { concatMap, tap } from 'rxjs/operators';
import { catchError, map } from 'rxjs/operators';
import { EstimateLineItemService } from '../services/estimate-line-item.service';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';

@Injectable()
export class EstimateTakeoffEffects {
  constructor(
    private actions$: Actions<EstimateTakeoffActions.EstimateTakeoffActionsUnion>,
    private estimateItemService: EstimateLineItemService,
    private toastService: ToastService,
    private translocoService: TranslocoService
  ) {}

  createEstimateLineItem$ = createEffect(() => 
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.createEstimateLineItem),
      tap(()=> { console.log("effect recieved create line item") }),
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
}
