import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { AssemblyMapperService } from '@hcworkspace/hcui/takeoff/assemblies/util';
import { AssembliesTakeoffApi } from '@hcworkspace/hcui/takeoff/assemblies/api';
import { NewAssemblyComponent } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { TypicalsApi } from '@hcworkspace/hcui/takeoff/typicals/api';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { ReplaceAssemblyRequest } from '@hcworkspace/takeoff/estimate/model';
import { EstimateLineItemMapper } from '@hcworkspace/takeoff/estimate/util';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { EMPTY, defer, of, zip } from 'rxjs';
import { catchError, concatMap, filter, map, switchMap, tap } from 'rxjs/operators';
import { EstimateLineItemService } from '../services/estimate-line-item.service';
import { SelectedItemsSignalService } from '../services/selected-items-signal.service';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { DescriptionByTakeoffIds } from '@hcworkspace/shared/estimating/annotations/model';

@Injectable()
export class EstimateTakeoffEffects {
  constructor(
    private actions$: Actions<
      EstimateTakeoffActions.EstimateTakeoffActionsUnion | ReturnType<typeof CoreTakeoffAction.takeoffEditSuccess>
    >,
    private estimateItemService: EstimateLineItemService,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private assembliesTakeoffApi: AssembliesTakeoffApi,
    private selectedItemsSignalService: SelectedItemsSignalService,
    private router: Router,
    private typicalsApi: TypicalsApi,
    private estimateLineItemMapper: EstimateLineItemMapper,
    private readonly assemblyMapperService: AssemblyMapperService,
    private annotationsApi: AnnotationsApi
  ) {}

  createEstimateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.createLineItem),
      concatMap((action) => {
        const createLineItemRequest = this.estimateLineItemMapper.mapToCreateComponentLineItemRequest(action.item);
        return this.estimateItemService.createComponentLineItem(createLineItemRequest).pipe(
          map((item) => {
            const itemDescription = item.itemDescription;
            this.toastService.success(
              this.translocoService.translate('estimateTakeoffFeature.insertItem.successInsert', { itemDescription })
            );
            return EstimateTakeoffActions.createLineItemSuccess({ item });
          }),
          catchError((err) => {
            this.toastService.error(this.translocoService.translate('estimateTakeoffFeature.insertItem.failedInsert'));

            return err.status === 409
              ? of(EstimateTakeoffActions.setIsLineItemDescriptionUniqueError({ isError: true }))
              : of(EstimateTakeoffActions.estimateTakeoffError());
          })
        );
      })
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

  updateEstimateLineItemsWbs$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.updateEstimateLineItemsWbs),
      concatMap((action) =>
        this.estimateItemService.updateEstimateLineItemsWbs(action.wbsUpdateRequest).pipe(
          map((_) => {
            this.toastService.success(
              this.translocoService.translate('estimateTakeoffFeature.updateEstimateLineItemsWbs.updateSuccess')
            );
            return EstimateTakeoffActions.updateEstimateLineItemsWbsSuccess({
              lineIds: action.wbsUpdateRequest.lineIds,
            });
          }),
          catchError(() => {
            this.toastService.error(
              this.translocoService.translate('estimateTakeoffFeature.updateEstimateLineItemsWbs.updateFailure')
            );
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        )
      )
    )
  );

  updateLineItemsQuantities$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.updateLineItemsQuantities),
      switchMap((action) => {
        const updateObservables = action.quantityUpdates.map((item) =>
          this.estimateItemService.updateLineItemQuantities(item.itemId, item.count, item.length).pipe(
            // Return the item ID for each successful update
            map(() => item.itemId),
            // Handle errors per item but continue with other items
            catchError((error) => {
              console.error(`Error updating item ${item.itemId}:`, error);
              // Return an observable with null to indicate failure but allow other updates to continue
              return of(null);
            })
          )
        );

        // Use zip for parallel processing with synchronized completion
        return zip(...updateObservables).pipe(
          map((updatedItemIds) => {
            // Filter out null values (failed updates)
            const successfulItemIds = updatedItemIds.filter((id) => id !== null);
            const failedCount = updatedItemIds.length - successfulItemIds.length;

            if (failedCount > 0) {
              this.toastService.error(
                this.translocoService.translate('estimateTakeoffFeature.updateItem.failedUpdate')
              );
              return EstimateTakeoffActions.estimateTakeoffError();
            }

            return EstimateTakeoffActions.updateLineItemsQuantitiesSuccess({
              lineItemId: successfulItemIds,
            });
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('estimateTakeoffFeature.updateItem.failedUpdate'));
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        );
      })
    )
  );

  getAssemblyLineItemDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.getAssemblyLineItemDetails),
      concatMap((action) =>
        this.assembliesTakeoffApi.getAssembly(action.estimateId, action.assemblyLineItemId).pipe(
          map((assemblyView) => {
            const contents = this.assemblyMapperService.mapAssemblyViewToEstimateLineItem(assemblyView);
            return EstimateTakeoffActions.expandedRowItemDetailsLoaded({
              items: contents,
              rowId: action.assemblyLineItemId,
              selectedWbsCategoryName: '',
            });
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
          map((typicalDefinition) => {
            return EstimateTakeoffActions.expandedRowItemDetailsLoaded({
              items: typicalDefinition.items,
              rowId: action.typicalLineItemId,
              selectedWbsCategoryName: typicalDefinition.categoryName,
            });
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
        const selectedItemUpdate = this.estimateLineItemMapper.mapToComponentDefinition({
          ...action.selectedLineItem,
        });
        const requestData = {
          isReplaceAllInstances: action.isReplaceAllEnabled,
          existingItemId: action.itemToReplace.itemId,
          estimateLineItemId: action.isReplaceAllEnabled ? null : action.itemToReplace.id,
          existingItemSizeString: action.itemToReplace.sizeString,
          replacementComponent: selectedItemUpdate,
        };

        return this.estimateItemService.replaceEstimateLineItem(action.estimateId, requestData).pipe(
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

  replaceAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.replaceAssembly),
      concatMap((action) => {
        const selectedAssemblyUpdate = { ...action.selectedReplacementAssembly };
        const originalAssembly = action.assemblyToReplace;

        const replaceAssemblyComponents: NewAssemblyComponent[] = selectedAssemblyUpdate.children.map((item) =>
          this.estimateLineItemMapper.mapToNewAssemblyComponent(item)
        );

        const replaceAssemblyRequest: ReplaceAssemblyRequest = {
          estimateId: originalAssembly.estimateId,

          estimateLineItemId: originalAssembly.id, //only to replace the original assembly

          newDescription: selectedAssemblyUpdate.itemDescription, //the new description of the assembly from the replacing assembly

          newItemId: selectedAssemblyUpdate.itemId, //the new item line item id created from the replacing assembly

          catalog: selectedAssemblyUpdate.catalog, //from the replacing assembly

          replaceAll: action.isReplaceAllEnabled,

          components: replaceAssemblyComponents, // create a new model that is the same with AssemblyReplaceComponent from the ELI Service
        };

        return this.estimateItemService.replaceAssembly(replaceAssemblyRequest).pipe(
          map((response: any) => {
            this.toastService.success(
              this.translocoService.translate('estimateTakeoffFeature.replaceAssembly.successReplace')
            );
            return EstimateTakeoffActions.replaceAssemblySuccess({
              takeoffIds: response.message.assemblyHeaderIds,
              newDescription: selectedAssemblyUpdate.itemDescription,
            });
          }),
          catchError(() => {
            this.toastService.error(
              this.translocoService.translate('estimateTakeoffFeature.replaceAssembly.failedReplace')
            );
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        );
      })
    )
  );

  replaceAssemblySuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateTakeoffActions.replaceAssemblySuccess),
        map((action) => {
          const descriptionsByTakeoffIds: DescriptionByTakeoffIds[] = [
            {
              takeoffIds: action.takeoffIds,
              description: action.newDescription,
            },
          ];
          this.annotationsApi.updateDescriptionsByTakeoffIds(descriptionsByTakeoffIds);
          return EMPTY;
        })
      ),
    { dispatch: false }
  );

  syncAnnotationDescriptionOnAssemblyEditSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CoreTakeoffAction.takeoffEditSuccess),
        filter((action) => !!action.id && !!action.description.trim()),
        tap((action) => {
          const descriptionsByTakeoffIds: DescriptionByTakeoffIds[] = [
            {
              takeoffIds: [action.id],
              description: action.description,
            },
          ];

          this.annotationsApi.updateDescriptionsByTakeoffIds(descriptionsByTakeoffIds);
        })
      ),
    { dispatch: false }
  );

  getItemsByAnnotationGroupIds$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.getItemsByAnnotationGroupIds),
      switchMap((action) =>
        this.estimateItemService.getItemsByAnnotationGroupIds(action.annotationGroupIds, action.estimateId).pipe(
          map((lineItemsFromServer) => {
            const selectedItemsFromMemory = this.selectedItemsSignalService.getSelectedItems();
            const memoryItemIds = new Set(selectedItemsFromMemory.map((item) => item.id));
            const newServerItems = lineItemsFromServer.filter((item) => !memoryItemIds.has(item.id));
            const allSelectedItems = selectedItemsFromMemory.concat(newServerItems);
            this.selectedItemsSignalService.setSelectedItems(allSelectedItems);
            return EstimateTakeoffActions.typicalItemsLoadedSuccess();
          }),
          catchError(() => {
            this.toastService.error(
              this.translocoService.translate('estimateTakeoffFeature.insertItem.failedCreateTypical')
            );
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        )
      )
    )
  );

  loadItemsForTypicalDialog$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.loadItemsForTypicalDialog),
      concatMap((action) =>
        defer(() => {
          this.selectedItemsSignalService.setSelectedItems(action.selectedItems);

          const validAnnotationGroupIds = Array.from(
            new Set(action.selectedItems.filter((item) => item.annotationGroupId).map((item) => item.annotationGroupId))
          );

          if (validAnnotationGroupIds.length > 0) {
            const estimateId = action.selectedItems[0].estimateId;
            return of(EstimateTakeoffActions.getItemsByAnnotationGroupIds({
              annotationGroupIds: validAnnotationGroupIds,
              estimateId,
            }));
          }
          return of(EstimateTakeoffActions.typicalItemsLoadedSuccess());
        }).pipe(
          catchError(() => {
            this.toastService.error(
              this.translocoService.translate('estimateTakeoffFeature.insertItem.failedCreateTypical')
            );
            return of(EstimateTakeoffActions.estimateTakeoffError());
          })
        )
      )
    )
  );

  typicalItemsLoadedSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateTakeoffActions.typicalItemsLoadedSuccess),
        map(() => {
          // Navigating to the named outlet
          this.router.navigate([{ outlets: { aux: 'takeoff-typicals' } }]);
        })
      ),
    { dispatch: false }
  );
}
