import { concatMap, filter, withLatestFrom, switchMap } from 'rxjs/operators';
import { catchError, map } from 'rxjs/operators';
import { EstimateLineItemService } from '../services/estimate-line-item.service';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';
import { StateService } from '../application-services/state.service';

@Injectable()
export class EstimateTakeoffEffects {
  constructor(
    private actions$: Actions<EstimateTakeoffActions.EstimateTakeoffActionsUnion>,
    private estimateItemService: EstimateLineItemService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private stateService: StateService,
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

  createAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.createAssembly),
      concatMap((action) =>
        this.estimateItemService.createAssembly(action.assembly).pipe(
          map((assembly) => {
            const itemDescription = assembly.itemDescription;
            this.toastService.success(
              this.translocoService.translate('estimateTakeoff.insertItem.successInsert', { itemDescription })
            );
            return EstimateTakeoffActions.createAssemblySuccess({ assembly });
          }),
          catchError((err) => {
            if (err.status === 409) {
              return of(EstimateTakeoffActions.setIsLineItemDescriptionUniqueError({ isError: true }));
            } else {
              this.toastService.error(this.translocoService.translate('estimateTakeoff.insertItem.failedInsert'));
              return of(EstimateTakeoffActions.estimateTakeoffError());
            }
          })
        )
      )
    )
  );

  duplicateAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.duplicateAssembly),
      concatMap((action) =>
        this.estimateItemService.duplicateAssembly(action.assembly, true).pipe(
          map((assembly) => {
            const itemDescription = assembly.itemDescription;
            this.toastService.success(
              this.translocoService.translate('estimateTakeoffFeature.duplicateAssembly.successDuplicate', {
                itemDescription,
              })
            );
            return EstimateTakeoffActions.duplicateAssemblySuccess({ assembly });
          }),
          catchError(() => {
            const itemDescription = action.assembly.itemDescription;
            this.toastService.error(
              this.translocoService.translate('estimateTakeoffFeature.duplicateAssembly.failedDuplicate', {
                itemDescription,
              })
            );
            return of(EstimateTakeoffActions.estimateTakeoffError());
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
              this.translocoService.translate('estimateTakeoff.duplicateItem.successDuplicate', {
                itemDescription: duplicateItem.itemDescription,
              })
            );
            return EstimateTakeoffActions.duplicateEstimateLineItemSuccess({ lineItem: duplicateItem });
          }),
          catchError(() => {
            this.toastService.error(
              this.translocoService.translate('estimateTakeoff.duplicateItem.failureDuplicate', {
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
            this.toastService.error(this.translocoService.translate('estimateTakeoff.updateItem.failedUpdate'));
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
        this.estimateItemService.deleteEstimateLineItems([action.itemId]).pipe(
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
            this.toastService.error(this.translocoService.translate('estimateTakeoff.deleteItem.failureDelete'));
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
              this.translocoService.translate('estimateTakeoff.deleteItem.successDeleteGeneric')
            );
            return EstimateTakeoffActions.deleteLineItemsByAnnotationGroupSuccess({ fittingId: action.fittingId });
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('estimateTakeoff.deleteItem.failureDelete'));
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        )
      )
    )
  );

  calculateLengthCountAssemblyPriceLabor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        EstimateTakeoffActions.updateSelectedAssemblyQuantities,
        EstimateTakeoffActions.updateAssemblyComponentItem,
        EstimateTakeoffActions.deleteAssemblyComponentItem,
        EstimateTakeoffActions.addAssemblyComponentItem
      ),
      withLatestFrom(this.estimateTakeoffFacade.selectedLineItem$, this.stateService.isPriceLaborSplitEnabled$),
      filter(([_, selectedEstimateLineItem]) => selectedEstimateLineItem.isAssembly),
      switchMap(([_, selectedEstimateLineItem, isPriceLaborSplitEnabled]) => {
        return this.estimateItemService
          .calculateLengthCountAssemblyPriceLabor(selectedEstimateLineItem, false, isPriceLaborSplitEnabled)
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

  createEstimateLineItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.createLineItems),
      concatMap((action) =>
        this.estimateItemService.createMultipleEstimateLineItems(action.lineItems).pipe(
          map((items) => {
            const itemDescription = items[0].itemDescription;
            const numberOfFittings = items.length - 1;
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
}
