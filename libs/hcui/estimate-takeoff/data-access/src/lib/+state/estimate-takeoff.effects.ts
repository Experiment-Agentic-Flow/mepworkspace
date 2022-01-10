import { concatMap, filter, withLatestFrom, switchMap } from 'rxjs/operators';
import { catchError, map } from 'rxjs/operators';
import { EstimateLineItemService } from '../services/estimate-line-item.service';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';
import { EstimateLineItem, WbsNodeExtended } from '@hcworkspace/data-models/estimate-models';

@Injectable()
export class EstimateTakeoffEffects {
  constructor(
    private actions$: Actions<EstimateTakeoffActions.EstimateTakeoffActionsUnion>,
    private estimateItemService: EstimateLineItemService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private toastService: ToastService,
    private translocoService: TranslocoService
  ) {}

  createEstimateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.createLineItem),
      concatMap((action) =>
        this.estimateItemService.createEstimateLineItem(action.item).pipe(
          map((item) => {
            const itemDescription = item.itemDescription;
            this.toastService.success(
              this.translocoService.translate('estimateTakeoff.insertItem.successInsert', { itemDescription })
            );
            return EstimateTakeoffActions.createLineItemSuccess({ item });
          }),
          catchError((err) => {
            this.toastService.error(this.translocoService.translate('estimateTakeoff.insertItem.failedInsert'));
            if (action.item.isAssembly) {
              return of(EstimateTakeoffActions.estimateTakeoffError());
            }
            return err.status === 409
              ? of(EstimateTakeoffActions.setIsLineItemDescriptionUniqueError({ isError: true }))
              : of(EstimateTakeoffActions.estimateTakeoffError());
          })
        )
      )
    )
  );

  updateEstimateLineItemQuantity$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.updateLineItemQuantity),
      concatMap((action) =>
        this.estimateItemService.updateEstimateLineItemQuantity(action.itemId, action.quantity).pipe(
          map((item) => {
            return EstimateTakeoffActions.updateLineItemQuantitySuccess();
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('estimateTakeoff.updateItem.failedUpdate'));
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        )
      )
    )
  );

  deleteEstimateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.deleteLineItem),
      concatMap((action) =>
        this.estimateItemService.deleteEstimateLineItem(action.itemId).pipe(
          map((item) => {
            return EstimateTakeoffActions.deleteLineItemSuccess();
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('estimateTakeoff.deleteItem.failureDelete'));
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        )
      )
    )
  );

  calculateAssemblyPriceLabour$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        EstimateTakeoffActions.updateSelectedLineItemQuantity,
        EstimateTakeoffActions.updateAssemblyItem,
        EstimateTakeoffActions.deleteAssemblyItem,
        EstimateTakeoffActions.addAssemblyItem
      ),
      withLatestFrom(this.estimateTakeoffFacade.selectedLineItem$),
      filter(([action, selectedEstimateLineItem]) => selectedEstimateLineItem.isAssembly),
      switchMap(([action, selectedEstimateLineItem]) => {
        return this.estimateItemService
          .calculateAssemblyPriceLabor(selectedEstimateLineItem.quantity, selectedEstimateLineItem)
          .pipe(
            map((response) => {
              return EstimateTakeoffActions.calculateAssemblyPriceLaborSuccess({ calculated: response });
            }),
            catchError(() => {
              this.toastService.error(
                this.translocoService.translate('estimateTakeoff.addItem.assemblyPriceLaborCalculationError')
              );
              return of(EstimateTakeoffActions.calculateAssemblyPriceLaborFailed());
            })
          );
      })
    )
  );

  buildLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.buildLineItem),
      map((action) => {
        const estimateLineItem = action.estimateLineItem;
        //set any wbs tags on estimate line item
        if (action.wbsNodes != null && action.wbsNodes.length > 0) {
          this.buildWbsMetadataForLineItem(estimateLineItem, action.wbsNodes);
          this.buildWbsMetadataForAssemblyItem(estimateLineItem, action.wbsNodes);
        }

        return EstimateTakeoffActions.createLineItem({ item: action.estimateLineItem });
      })
    )
  );

  createEstimateLineItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.createLineItems),
      concatMap((action) =>
        this.estimateItemService.createMultipleEstimateLineItems(action.lineItems).pipe(
          map((items) => {
            const itemDescription = items[0].itemDescription;
            const numberOfFittings = items.length.toString();
            this.toastService.success(
              this.translocoService.translate('estimateTakeoff.insertItem.automaticFittingsSuccess', {
                itemDescription,
                numberOfFittings,
              })
            );
            return EstimateTakeoffActions.createLineItemsSuccess({ lineItems: items });
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('estimateTakeoff.insertItem.failedInsert'));
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        )
      )
    )
  );

  //Set the wbs information and wbs metadata to the estimate line item
  private buildWbsMetadataForLineItem(estimateLineItem: EstimateLineItem, nodes: WbsNodeExtended[]) {
    estimateLineItem.wbsMetadata = {};
    nodes.forEach((node) => {
      this.buildWbsMetadata(estimateLineItem, node);
    });
  }

  private buildWbsMetadata(estimateLineItem: EstimateLineItem, node: WbsNodeExtended) {
    const wbsProperty =
      node.treeName === 'Work Breakdown'
        ? 'workBreakdown1'
        : node.treeName.charAt(0).toLowerCase() + node.treeName.slice(1);
    estimateLineItem[wbsProperty] = node.nodeName;
    estimateLineItem.wbsMetadata[wbsProperty] = {
      nodeId: node.id,
      forestId: node.forestId,
      treeId: node.treeId,
    };
  }

  //Set the wbs information and wbs metadata to the assemblies items
  private buildWbsMetadataForAssemblyItem(estimateLineItem: EstimateLineItem, nodes: WbsNodeExtended[]) {
    if (estimateLineItem.isAssembly) {
      estimateLineItem.children?.forEach((item) => {
        this.buildWbsMetadataForLineItem(item, nodes);
      });
    }
  }
}
