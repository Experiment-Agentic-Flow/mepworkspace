import { Injectable } from '@angular/core';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, concatMap, map, switchMap } from 'rxjs/operators';
import { EstimateLineItemService } from '../services/estimate-line-item.service';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { SelectedItemsSignalService } from '../services/selected-items-signal.service';
import { Router } from '@angular/router';
import { TypicalsApi } from '@hcworkspace/hcui/typicals/api';
import { AssembliesTakeoffApi } from '@hcworkspace/hcui/takeoff/assemblies/api';

@Injectable()
export class EstimateTakeoffEffects {
  constructor(
    private actions$: Actions<EstimateTakeoffActions.EstimateTakeoffActionsUnion>,
    private estimateItemService: EstimateLineItemService,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private assembliesTakeoffApi: AssembliesTakeoffApi,
    private selectedItemsSignalService: SelectedItemsSignalService,
    private router: Router,
    private typicalsApi: TypicalsApi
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

  duplicateEstimateLineItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.duplicateEstimateLineItems),
      concatMap((action) =>
        this.estimateItemService.duplicateEstimateLineItems(action.estimateId, action.lineItems).pipe(
          map((_) => {
            this.toastService.success(
              this.translocoService.translate('estimateTakeoffFeature.multipleDuplicateItems.successDuplicate')
            );
            return EstimateTakeoffActions.duplicateEstimateLineItemsSuccess();
          }),
          catchError(() => {
            this.toastService.error(
              this.translocoService.translate('estimateTakeoffFeature.multipleDuplicateItems.duplicationFailure')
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
            return EstimateTakeoffActions.updateLineItemQuantitiesSuccess({ lineItemId: action.itemId});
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

  getAssemblyLineItemDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.getAssemblyLineItemDetails),
      concatMap((action) =>
        this.assembliesTakeoffApi.getAssemblyContents(action.estimateId, action.assemblyLineItemId).pipe(
          map((contents) => {
            return EstimateTakeoffActions.expandedRowItemDetailsLoaded({ items: contents, rowId: action.assemblyLineItemId, selectedWbsCategoryName: '' });
          }),
          catchError((error) => {
            return of(EstimateTakeoffActions.expandedRowItemDetailsError());
          })
        )
      )
    )
  );

  getTypicalLineItemDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.getTypicalLineItemDetails),
      concatMap((action) =>
        this.typicalsApi.getTypicalRowDetails(action.estimateId, action.typicalLineItemId).pipe(
          map((contents) => {
            return EstimateTakeoffActions.expandedRowItemDetailsLoaded(
              { items: contents.items, rowId: action.typicalLineItemId, selectedWbsCategoryName: contents.categoryName});
          }),
          catchError((error) => {
            return of(EstimateTakeoffActions.expandedRowItemDetailsError());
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
            this.toastService.success(
              this.translocoService.translate('estimateTakeoffFeature.replaceItem.successReplace')
            );
            return EstimateTakeoffActions.replaceEstimateLineItemSuccess();
          }),
          catchError(() => {
            this.toastService.error(
              this.translocoService.translate('estimateTakeoffFeature.replaceItem.failedReplace')
            );
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        );
      })
    )
  );

  getItemsByAnnotationGroupIds$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.getItemsByAnnotationGroupIds),
      switchMap((action) =>
        this.estimateItemService.getItemsByAnnotationGroupIds(action.annotationGroupIds).pipe(
          map((lineItemsFromServer) => {
            const selectedItemsFromMemory = this.selectedItemsSignalService.getSelectedItems();
            const allSelectedItems = selectedItemsFromMemory.concat(lineItemsFromServer);
            this.selectedItemsSignalService.setSelectedItems(allSelectedItems);
            return EstimateTakeoffActions.typicalItemsLoadedSuccess();
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('estimateTakeoffFeature.insertItem.failedCreateTypical'));
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        )
      )
    )
  );

  loadItemsForTypicalDialog$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.loadItemsForTypicalDialog),
      map((action) => {
        const selectedItemsWithoutAnnotation = action.selectedItems.filter((item) => !item.annotationGroupId);
        this.selectedItemsSignalService.setSelectedItems(selectedItemsWithoutAnnotation);

        const validAnnotationGroupIds = Array.from(new Set(action.selectedItems
          .filter((item) => item.annotationGroupId)
          .map((item) => item.annotationGroupId)));

        if(validAnnotationGroupIds.length > 0){
          return EstimateTakeoffActions.getItemsByAnnotationGroupIds({ annotationGroupIds: validAnnotationGroupIds });
        }
        return EstimateTakeoffActions.typicalItemsLoadedSuccess();
      }),
      catchError(() => {
        this.toastService.error(this.translocoService.translate('estimateTakeoffFeature.insertItem.failedCreateTypical'));
        return of(EstimateTakeoffActions.estimateTakeoffError());
      })
    )
  );

  typicalItemsLoadedSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.typicalItemsLoadedSuccess),
      map(() => {
        // Navigating to the named outlet
        this.router.navigate([{ outlets: { aux: 'takeoff-typicals' } }]);
      })
    ), { dispatch: false }
  );
}
