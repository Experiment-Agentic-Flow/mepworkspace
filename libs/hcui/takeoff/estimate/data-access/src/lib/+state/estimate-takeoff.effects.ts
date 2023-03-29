import { concatMap } from 'rxjs/operators';
import { catchError, map } from 'rxjs/operators';
import { EstimateLineItemService } from '../services/estimate-line-item.service';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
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
      ofType(EstimateTakeoffActions.createLineItem),
      concatMap((action) =>
        this.estimateItemService.createEstimateLineItem(action.item).pipe(
          map((item) => {
            const itemDescription = item.itemDescription;
            this.toastService.success(
              this.translocoService.translate('estimateTakeoffFeature.insertItem.successInsert', { itemDescription })
            );
            return EstimateTakeoffActions.createLineItemSuccess({ item });
          }),
          catchError((err) => {
            this.toastService.error(this.translocoService.translate('estimateTakeoffFeature.insertItem.failedInsert'));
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

  duplicateEstimateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.duplicateEstimateLineItem),
      concatMap((action) =>
        this.estimateItemService.duplicateEstimateLineItem(action.lineItem).pipe(
          map((duplicateItem) => {
            this.toastService.success(
              this.translocoService.translate('estimateTakeoffFeature.duplicateItem.successDuplicate', {
                itemDescription: duplicateItem.itemDescription,
              })
            );
            return EstimateTakeoffActions.duplicateEstimateLineItemSuccess({ lineItem: duplicateItem });
          }),
          catchError(() => {
            this.toastService.error(
              this.translocoService.translate('estimateTakeoffFeature.duplicateItem.failureDuplicate', {
                itemDescription: action.lineItem.itemDescription,
              })
            );
            return of(EstimateTakeoffActions.estimateTakeoffError());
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
            this.toastService.error(this.translocoService.translate('estimateTakeoffFeature.updateItem.failedUpdate'));
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        )
      )
    )
  );

  updateLineItemQuantities$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.updateLineItemQuantities),
      concatMap((action) =>
        this.estimateItemService.updateLineItemQuantities(action.itemId, action.count, action.length).pipe(
          map(() => {
            return EstimateTakeoffActions.updateLineItemQuantitiesSuccess();
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('estimateTakeoffFeature.updateItem.failedUpdate'));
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
        this.estimateItemService.deleteEstimateLineItems([action.itemId]).pipe(
          map((item) => {
            return EstimateTakeoffActions.deleteLineItemSuccess();
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('estimateTakeoffFeature.deleteItem.failureDelete'));
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        )
      )
    )
  );

  deleteLineItemsByAnnotations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.deleteLineItemsByAnnotations),
      concatMap((action) =>
        this.estimateItemService.deleteEstimateLineItems(action.itemIds).pipe(
          map(() => {
            return EstimateTakeoffActions.deleteLineItemsByAnnotationsSuccess({
              annotationDetails: action.annotationDetails,
            });
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('estimateTakeoffFeature.deleteItem.failureDelete'));
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        )
      )
    )
  );

  deleteLineItemsByAnnotationGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.deleteLineItemsByAnnotationGroup),
      concatMap((action) =>
        this.estimateItemService.deleteEstimateLineItems(action.itemIds).pipe(
          map(() => {
            this.toastService.success(
              this.translocoService.translate('estimateTakeoffFeature.deleteItem.successDeleteGeneric')
            );
            return EstimateTakeoffActions.deleteLineItemsByAnnotationGroupSuccess({ fittingId: action.fittingId });
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('estimateTakeoffFeature.deleteItem.failureDelete'));
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        )
      )
    )
  );

  createEstimateLineItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.createLineItems),
      concatMap((action) =>
        this.estimateItemService.createMultipleEstimateLineItems(action.lineItems).pipe(
          map((items) => {
            const itemDescription = items[0].itemDescription;
            const numberOfFittings = items.length - 1;
            this.toastService.success(
              this.translocoService.translate('estimateTakeoffFeature.insertItem.automaticFittingsSuccess', {
                itemDescription,
                numberOfFittings,
              })
            );
            return EstimateTakeoffActions.createLineItemsSuccess({ lineItems: items });
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('estimateTakeoffFeature.insertItem.failedInsert'));
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        )
      )
    )
  );

  replaceEstimateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.replaceEstimateLineItem),
      concatMap((action) => {
        //set the id of the selectedLineItem with null because because its not used for replacement on server
        const selectedItemUpdate = { ...action.selectedLineItem };
        selectedItemUpdate.id = null;

        const requestData = {
          estimateId: action.estimateId,
          isReplaceAllEnabled: action.isReplaceAllEnabled,
          itemId: action.itemToReplace.itemId,
          itemToReplaceId: action.itemToReplace.id,
          sizeString: action.itemToReplace.sizeString,
          substituteItem: selectedItemUpdate,
        };

        return this.estimateItemService.replaceEstimateLineItem(requestData).pipe(
          map(() => {
            this.toastService.success(this.translocoService.translate('estimateTakeoffFeature.replaceItem.successReplace'));
            return EstimateTakeoffActions.replaceEstimateLineItemSuccess();
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('estimateTakeoffFeature.replaceItem.failedReplace'));
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        );
      })
    )
  );
}
