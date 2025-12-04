import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as QuantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import { catchError, concatMap, exhaustMap, filter, map, switchMap } from 'rxjs/operators';
import { firstValueFrom, Observable, of } from 'rxjs';
import { QuantityTakeoffService } from '../../services/quantity-takeoff.service';
import { OriginType, QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';
import { DrawingsEvents } from '@hcworkspace/shared/estimating/drawings/api';
import { QuantityTakeoffOPFSService } from '../../services/quantity-takeoff-opfs.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Objects3DIdentifier } from '../../models/objects-3D-Identifier';
import { ConnectFileItem } from '../../models/connect-file-data.interface';
import { ChangeSetUpdateRequest } from '../../models/change-set-details';
import { ManualTakeoffBatchModificationRequest } from '../../models/manual-takeoff-batch-modification-request.interface';

@Injectable()
export class QuantityTakeoffManagerEffects {
  constructor(
    private actions$: Actions,
    private quantityTakeoffService: QuantityTakeoffService,
    private quantityTakeoffOPFSService: QuantityTakeoffOPFSService,
    private featureFlagsApi: FeatureFlagsApi
  ) {}

  delete3DTakeoffEntry$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.itemDelete),
      concatMap(({ id, parentToUpdate }) => {
        const deleteRequest: ChangeSetUpdateRequest = {
          id,
          estimateId: parentToUpdate?.estimateId ?? '',
          parentId: parentToUpdate?.id ?? null,
          isDeleted: true,
        };

        return this.quantityTakeoffService.updateTakeoffItem(deleteRequest).pipe(
          concatMap(async (result) => {
            if (!result) {
              return QuantityTakeoffManagerAction.takeoffEntryDeleteFailure({
                error: new Error('Failed to delete 3D takeoff entry'),
              });
            }
            
            // API succeeded - now perform OPFS cleanup
            const opfsSuccess = await this.quantityTakeoffOPFSService.performTakeoffDeletion(id, parentToUpdate);
            
            if (!opfsSuccess) {
              return QuantityTakeoffManagerAction.takeoffEntryDeleteFailure({
                error: new Error('Failed to update OPFS after 3D takeoff deletion'),
              });
            }
            
            return QuantityTakeoffManagerAction.takeoffEntryDeleteSuccess();
          }),
          catchError((error) => {
            return of(QuantityTakeoffManagerAction.takeoffEntryDeleteFailure({ error }));
          })
        );
      })
    )
  );

  // clear highlights when the selected row is missing or has Manual origin
  clear3DHighlightsOnManualOrDeselecting$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.rowSelected),
      filter((action) => {
        const row = action.value;
        return !row || row.origin === OriginType.manual;
      }),
      map(() => QuantityTakeoffManagerAction.clear3DObjectsToHighlight())
    )
  );

  // parent rows with Model3D or Varies origin -> load child indices and dispatch highlight action
  highlightParentElements$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.rowSelected),
      filter((action) => {
        const row = action.value;
        return (
          !!row && row.parentId === null && (row.origin === OriginType.model3D || row.origin === OriginType.varies)
        );
      }),
      switchMap((action) => {
        const row: QuantityTakeoffItem = action.value;
        return this.quantityTakeoffOPFSService.getModel3DIndicesAssociatedWithTakeoffItem$(row.id).pipe(
          map((modelIndices) => {
            // If service returned nothing, clear highlights
            if (!modelIndices || modelIndices.length === 0) {
              return QuantityTakeoffManagerAction.clear3DObjectsToHighlight();
            }
            const referenceId = row.referenceId;
            return QuantityTakeoffManagerAction.set3DObjectsToHighlight({
              value: { referenceId, modelIndices },
            });
          }),
          catchError(() => of(QuantityTakeoffManagerAction.clear3DObjectsToHighlight()))
        );
      })
    )
  );

  // child elements -> highlight the single model index 
  highlightChildElement$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.rowSelected),
      filter((action) => {
        const row = action.value;
        // ensure it's a child row and not manual origin
        return !!row && row.parentId !== null && row.origin !== OriginType.manual;
      }),
      switchMap((action) => {
        const row: QuantityTakeoffItem = action.value;
        const modelIndices = [row.model3DItemIdIndex?.idx];
        const referenceId = row.referenceId;
        return of(
          QuantityTakeoffManagerAction.set3DObjectsToHighlight({
            value: { referenceId, modelIndices },
          })
        );
      })
    )
  );

  removePropertyChangeset$ = createEffect(() =>
  this.actions$.pipe(
    ofType(QuantityTakeoffManagerAction.removePropertyChangeset),
    switchMap((action) =>
      this.quantityTakeoffService.updateTakeoffItem(action.removePropertyChangesetRequest).pipe(
        map((result) =>
          QuantityTakeoffManagerAction.setPropertyChangesetRemovalResult({ isSuccess: result })
        ),
        catchError(() =>
          of(QuantityTakeoffManagerAction.setPropertyChangesetRemovalResult({ isSuccess: false }))
        )
      )
    )
  )
);

  drawingSelected$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DrawingsEvents.drawingSelected),
      filter(() => this.featureFlagsApi.getFlagStatus('LC_3dQuantityTakeoff')()),
      map(() => {
        return QuantityTakeoffManagerAction.setDrawingSelected({ drawingSelected: true });
      })
    )
  );

  downloadConnectModelsData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.downloadConnectModels),
      switchMap(({ jobModelsList }) =>
        this.quantityTakeoffOPFSService.downloadConnectModels(jobModelsList).pipe(
          map((result) => {
            return QuantityTakeoffManagerAction.downloadConnectModelsSuccess({
              result,
              jobModelsList,
            });
          }),
          catchError((error) => of(QuantityTakeoffManagerAction.downloadConnectModelsFailure({ error })))
        )
      )
    )
  );

  processConnectModelsData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        QuantityTakeoffManagerAction.downloadConnectModelsSuccess,
        QuantityTakeoffManagerAction.processModelUpdates
      ),
      switchMap((action) => {
        return this.quantityTakeoffOPFSService.processConnectFilesData(action.jobModelsList).pipe(
          map((result) => {
            if (!result) {
              return QuantityTakeoffManagerAction.processConnectModelsDataFailure({
                error: new Error('Connect files processing failed'),
              });
            }
            return QuantityTakeoffManagerAction.processConnectModelsDataSuccess({ result });
          }),
          catchError((error) => of(QuantityTakeoffManagerAction.processConnectModelsDataFailure({ error })))
        );
      })
    )
  );

  publishTakeoffData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.publishTakeoffData),
      exhaustMap(({ takeoffDataPublishRequest }) =>
        this.quantityTakeoffOPFSService.loadEstimateItems(takeoffDataPublishRequest.activeColumns).pipe(
          switchMap((connectFileItems) =>
            this.quantityTakeoffService
              .publishTakeoffData(connectFileItems)
              .pipe(
                map((result) =>
                  result
                    ? QuantityTakeoffManagerAction.publishTakeoffDataSuccess({ result })
                    : QuantityTakeoffManagerAction.publishTakeoffDataFailure({
                        error: new Error('Failed to publish takeoff data'),
                      })
                )
              )
          ),
          catchError((error) => of(QuantityTakeoffManagerAction.publishTakeoffDataFailure({ error })))
        )
      )
    )
  );

  addTakeoffEntries$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.addTakeoffEntry),
      switchMap(({ manualTakeoffEntries, parentToUpdate }) =>
        this.quantityTakeoffService.applyTakeoffChanges({ itemsToUpsert: manualTakeoffEntries }).pipe(
          switchMap(async (apiSuccess) => {
            if (!apiSuccess) {
              return QuantityTakeoffManagerAction.addTakeoffEntryFailure({
                error: new Error('Failed to add takeoff Entries'),
              });
            }
            
            // Separate entries by type: elements (with parentId) and new parents (without parentId or jobModelId)
            const elements = manualTakeoffEntries.filter(entry => !!entry.parentId);
            const newParents = manualTakeoffEntries.filter(entry => !entry.parentId && !entry.jobModelId && !parentToUpdate);
            
            // Persist elements and new parents in parallel
            const [elementsSuccess, newParentsSuccess, parentUpdateSuccess] = await Promise.all([
              firstValueFrom(this.quantityTakeoffOPFSService.addTakeoffEntries(elements)),
              newParents.length > 0 
                ? firstValueFrom(this.quantityTakeoffOPFSService.addTakeoffEntries(newParents))
                : Promise.resolve(true),
              parentToUpdate 
                ? this.quantityTakeoffOPFSService.replaceEstimateItem(parentToUpdate)
                : Promise.resolve(true)
            ]);
            
            // Calculate overall success
            const allSuccess = elementsSuccess && newParentsSuccess && parentUpdateSuccess;
            
            // Return success action with combined result
            return QuantityTakeoffManagerAction.addTakeoffEntrySuccess({ result: allSuccess });
          }),
          catchError((error) => of(QuantityTakeoffManagerAction.addTakeoffEntryFailure({ error })))
        )
      )
    )
  );

  deleteManualTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.deleteManualTakeoff),
      concatMap(({ id, parentToUpdate }) => {
        // Build the request for the API
        // Only include parentToUpdate if it's a manual item (manual origin AND no jobModelId)
        const itemsToUpsert = 
          parentToUpdate?.origin === OriginType.manual && !parentToUpdate.jobModelId
            ? [parentToUpdate]
            : undefined;
        
        const request: ManualTakeoffBatchModificationRequest = {
          idToDelete: id,
          itemsToUpsert
        };
        
        return this.quantityTakeoffService.applyTakeoffChanges(request).pipe(
          concatMap(async (result) => {
            if (!result) {
              return QuantityTakeoffManagerAction.takeoffEntryDeleteFailure({
                error: new Error('Failed to delete manual takeoff entry'),
              });
            }
            
            // API succeeded - now perform OPFS cleanup with parent update
            const opfsSuccess = await this.quantityTakeoffOPFSService.performTakeoffDeletion(id, parentToUpdate);
            
            if (!opfsSuccess) {
              return QuantityTakeoffManagerAction.takeoffEntryDeleteFailure({
                error: new Error('Failed to update OPFS after manual takeoff deletion'),
              });
            }
            
            return QuantityTakeoffManagerAction.takeoffEntryDeleteSuccess();
          }),
          catchError((error) => of(QuantityTakeoffManagerAction.takeoffEntryDeleteFailure({ error })))
        );
      })
    )
  );

  updateTakeoffEntry$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.updateTakeoffEntry),
      concatMap(({ itemToUpdate, propertyName, parentToUpdate }) => {
        const propertyValue = itemToUpdate[propertyName];
        const rawValue = propertyValue && typeof propertyValue === 'object' && 'value' in propertyValue 
          ? propertyValue.value 
          : propertyValue;
        const serializedValue = typeof rawValue === 'string' ? rawValue : JSON.stringify(rawValue);

        // Determine which API to call based on origin
        const isManualTakeoff = itemToUpdate.origin === OriginType.manual;
        const isElement = !!itemToUpdate.parentId;
        
        let apiCall$: Observable<boolean>;
        
        if (isManualTakeoff) {
          // For manual takeoff: use applyTakeoffChanges with TakeoffItemPatch
          const request: ManualTakeoffBatchModificationRequest = {
            itemPatches: [{
              id: itemToUpdate.id,
              field: propertyName,
              updatedValue: rawValue
            }]
          };
          
          // If we have a parent update (for element edits), include it
          if (parentToUpdate) {
            request.itemPatches.push({
              id: parentToUpdate.id,
              field: propertyName,
              updatedValue: parentToUpdate[propertyName]
            });
          }
          
          apiCall$ = this.quantityTakeoffService.applyTakeoffChanges(request);
        } else {
          // For 3D model items: use updateTakeoffItem with ChangeSetUpdateRequest
          const changeSetRequest: ChangeSetUpdateRequest = {
            id: itemToUpdate.id,
            estimateId: itemToUpdate.estimateId,
            parentId: itemToUpdate.parentId ?? null,
            changeset: {
              fieldName: propertyName,
              value: serializedValue,
            },
          };
          apiCall$ = this.quantityTakeoffService.updateTakeoffItem(changeSetRequest);
        }
        
        return apiCall$.pipe(
          concatMap(async (result) => {
            if (!result) {
              return QuantityTakeoffManagerAction.updateTakeoffEntryFailure({
                error: new Error('Failed to update takeoff entry'),
              });
            }
            
            // API succeeded - now update OPFS
            let opfsSuccess: boolean;
            
            if (isElement) {
              // Update element in OPFS
              opfsSuccess = await this.quantityTakeoffOPFSService.updateEstimateElement(
                itemToUpdate.id,
                itemToUpdate.parentId,
                propertyName,
                itemToUpdate[propertyName]
              );
            } else {
              // Update item in OPFS
              opfsSuccess = await this.quantityTakeoffOPFSService.updateEstimateItem(
                itemToUpdate.id,
                propertyName,
                itemToUpdate[propertyName]
              );
              
              // If this is an itemType update, propagate to child elements
              if (opfsSuccess && propertyName === 'itemType') {
                const propagateSuccess = await this.quantityTakeoffOPFSService.updateEstimateElementOnItemTypeChange(
                  itemToUpdate.id,
                  propertyName,
                  itemToUpdate[propertyName]
                );
                
                if (!propagateSuccess) {
                  return QuantityTakeoffManagerAction.updateTakeoffEntryFailure({
                    error: new Error('Failed to propagate itemType change to child elements'),
                  });
                }
              }
            }
            
            if (!opfsSuccess) {
              return QuantityTakeoffManagerAction.updateTakeoffEntryFailure({
                error: new Error('Failed to update OPFS after takeoff entry update'),
              });
            }
            
            // If we have a parent to update, update it in OPFS as well
            if (parentToUpdate && isElement) {
              const parentUpdateSuccess = await this.quantityTakeoffOPFSService.updateEstimateItem(
                parentToUpdate.id,
                propertyName,
                parentToUpdate[propertyName]
              );
              
              if (!parentUpdateSuccess) {
                return QuantityTakeoffManagerAction.updateTakeoffEntryFailure({
                  error: new Error('Failed to update parent in OPFS after element update'),
                });
              }
            }
            
            return QuantityTakeoffManagerAction.updateTakeoffEntrySuccess({ result: true });
          }),
          catchError((error) => of(QuantityTakeoffManagerAction.updateTakeoffEntryFailure({ error })))
        );
      })
    )
  );
}
