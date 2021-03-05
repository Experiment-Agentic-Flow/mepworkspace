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
    private translocoService: TranslocoService
  ) {}

  createEstimateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.createEstimateLineItem),
      switchMap((action) =>
        this.estimateItemService.createEstimateLineItem(action.item).pipe(
          take(1),
          map((item: EstimateLineItem) => {
            const itemDescription = item.itemDescription;
            this.toastService.success(
              this.translocoService.translate('estimateTakeoff.insertItem.successInsert', { itemDescription })
            );
            return EstimateTakeoffActions.createEstimateLineItemSuccess({ item });
          }),
          catchError(async (error) => {
            this.logsFacade.saveLog(`${error.message}`, 'error');
            return EstimateTakeoffActions.estimateTakeoffError();
          })
        )
      )
    )
  );

  buildWbsMetadataForEstimateLineItemCreation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.buildWbsMetadataForEstimateLineItemCreation),
      map((action) => {
        //wbsMetadataBuilder
        const TREE_KEY: string = 'mepwbsbase';
        const estimateLineItem = action.item;

        estimateLineItem[`${TREE_KEY}${action.node.treeId}`] = action.node.nodeName;
        estimateLineItem.wbsMetadata[`${TREE_KEY}${action.node.treeId}`] = {
          nodeId: action.node.id,
          forestId: action.node.forestId,
        };
        return EstimateTakeoffActions.buildWbsMetadataForEstimateLineItemCreationSuccess({ item: estimateLineItem });
      })
    )
  );

  buildWbsMetadataForEstimateLineItemCreationSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.buildWbsMetadataForEstimateLineItemCreationSuccess),
      map((action) => {
        return EstimateTakeoffActions.createEstimateLineItem({ item: action.item });
      })
    )
  );
}
