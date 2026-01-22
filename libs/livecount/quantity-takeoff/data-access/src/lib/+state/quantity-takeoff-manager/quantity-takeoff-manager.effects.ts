import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as QuantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import { catchError, concatMap, debounceTime, exhaustMap, filter, map, retry, switchMap, take, withLatestFrom } from 'rxjs/operators';
import { asyncScheduler, firstValueFrom, Observable, of, timer } from 'rxjs';
import { QuantityTakeoffService } from '../../services/quantity-takeoff.service';
import { OriginType, QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';
import { DrawingsEvents } from '@hcworkspace/shared/estimating/drawings/api';
import { QuantityTakeoffOPFSService } from '../../services/quantity-takeoff-opfs.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Objects3DIdentifier } from '../../models/objects-3D-Identifier';
import { ConnectFileItem } from '../../models/connect-file-data.interface';
import { ChangeSetUpdateRequest } from '../../models/change-set-details';
import { ManualTakeoffBatchModificationRequest } from '../../models/manual-takeoff-batch-modification-request.interface';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { QuantityTakeoffManagerFacade } from './quantity-takeoff-manager.facade';

@Injectable()
export class QuantityTakeoffManagerEffects {
  constructor(
    private actions$: Actions,
    private quantityTakeoffService: QuantityTakeoffService,
    private quantityTakeoffOPFSService: QuantityTakeoffOPFSService,
    private featureFlagsApi: FeatureFlagsApi,
    private estimatesApi: EstimatesApi,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade
  ) {}

  delete3DTakeoffEntry$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.itemDelete),
      concatMap(({ id, parentToUpdate }) => {
        const deleteRequest: ChangeSetUpdateRequest = {
          id,
          estimateId: this.estimatesApi.selectedEstimateId(),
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
        // Determine API call based on item origin
        const apiCall$ = this.buildUpdateApiCall(itemToUpdate, propertyName, parentToUpdate);
        
        return apiCall$.pipe(
          concatMap(async (result) => {
            if (!result) {
              return QuantityTakeoffManagerAction.updateTakeoffEntryFailure({
                error: new Error('Failed to update takeoff entry'),
              });
            }
            
            // API succeeded - now update OPFS
            const opfsSuccess = await this.updateOPFSAfterEntryUpdate(itemToUpdate, propertyName, parentToUpdate);
            
            if (!opfsSuccess) {
              return QuantityTakeoffManagerAction.updateTakeoffEntryFailure({
                error: new Error('Failed to update OPFS after takeoff entry update'),
              });
            }
            
            return QuantityTakeoffManagerAction.updateTakeoffEntrySuccess({ result: true });
          }),
          catchError((error) => of(QuantityTakeoffManagerAction.updateTakeoffEntryFailure({ error })))
        );
      })
    )
  );

  /**
   * Builds the appropriate API call based on item origin (manual vs 3D model)
   */
  private buildUpdateApiCall(
    itemToUpdate: ConnectFileItem,
    propertyName: string,
    parentToUpdate?: ConnectFileItem
  ): Observable<boolean> {
    const isManualTakeoff = itemToUpdate.origin === OriginType.manual;
    
    if (isManualTakeoff) {
      return this.buildManualTakeoffUpdateRequest(itemToUpdate, propertyName, parentToUpdate);
    } else {
      return this.build3DModelUpdateRequest(itemToUpdate, propertyName);
    }
  }

  /**
   * Builds API request for manual takeoff updates using applyTakeoffChanges
   */
  private buildManualTakeoffUpdateRequest(
    itemToUpdate: ConnectFileItem,
    propertyName: string,
    parentToUpdate?: ConnectFileItem
  ): Observable<boolean> {
    const request: ManualTakeoffBatchModificationRequest = {
      itemPatches: [
        {
          id: itemToUpdate.id,
          field: propertyName,
          updatedValue: itemToUpdate[propertyName]
        }
      ]
    };
    
    // If a parent exists with a manual origin (and no jobModelId), include it for updates (element edits)
    if (parentToUpdate?.origin === OriginType.manual && !parentToUpdate.jobModelId) {
      request.itemPatches.push({
        id: parentToUpdate.id,
        field: propertyName,
        updatedValue: parentToUpdate[propertyName]
      });
    }
    
    return this.quantityTakeoffService.applyTakeoffChanges(request);
  }

  /**
   * Builds API request for 3D model takeoff updates using updateTakeoffItem
   * Note: The 3D model API expects all changeset values as serialized strings,
   * unlike the manual takeoff API which accepts typed primitives
   */
  private build3DModelUpdateRequest(
    itemToUpdate: ConnectFileItem,
    propertyName: string
  ): Observable<boolean> {
    const propertyValue = itemToUpdate[propertyName];
    const rawValue = this.extractPrimitiveValue(propertyValue);
    
    const serializedValue = rawValue === null 
      ? null 
      : (typeof rawValue === 'string' ? rawValue : JSON.stringify(rawValue));

    // 3D model changeset API expects string representation
    // Numbers are JSON.stringified, strings are passed as-is, null remains null
    const changeSetRequest: ChangeSetUpdateRequest = {
      id: itemToUpdate.id,
      estimateId: itemToUpdate.estimateId,
      parentId: itemToUpdate.parentId ?? null,
      changeset: {
        fieldName: propertyName,
        value: serializedValue,
      },
    };
    
    return this.quantityTakeoffService.updateTakeoffItem(changeSetRequest);
  }

  /**
   * Extracts primitive value from PropertyDetail or returns the value as-is
   */
  private extractPrimitiveValue(propertyValue: any): string | number {
    if (propertyValue && typeof propertyValue === 'object' && 'value' in propertyValue) {
      return propertyValue.value;
    }
    return propertyValue;
  }

  /**
   * Updates OPFS after successful API call, including parent updates if applicable
   */
  private async updateOPFSAfterEntryUpdate(
    itemToUpdate: ConnectFileItem,
    propertyName: string,
    parentToUpdate?: ConnectFileItem
  ): Promise<boolean> {
    const isElement = !!itemToUpdate.parentId;
    
    // Update the item/element itself
    const itemUpdateSuccess = await this.updateItemInOPFS(itemToUpdate, propertyName, isElement);
    if (!itemUpdateSuccess) {
      return false;
    }
    
    // If itemType changed on a parent, propagate to children
    if (!isElement && propertyName === 'itemType') {
      const propagateSuccess = await this.quantityTakeoffOPFSService.updateEstimateElementOnItemTypeChange(
        itemToUpdate.id,
        propertyName,
        itemToUpdate[propertyName]
      );
      
      if (!propagateSuccess) {
        return false;
      }
    }
    
    // Update parent if provided (element edits)
    if (parentToUpdate && isElement) {
      return await this.quantityTakeoffOPFSService.updateEstimateItem(
        parentToUpdate.id,
        propertyName,
        parentToUpdate[propertyName]
      );
    }
    
    return true;
  }

  /**
   * Updates a single item or element in OPFS
   */
  private async updateItemInOPFS(
    item: ConnectFileItem,
    propertyName: string,
    isElement: boolean
  ): Promise<boolean> {
    if (isElement) {
      return await this.quantityTakeoffOPFSService.updateEstimateElement(
        item.id,
        item.parentId,
        propertyName,
        item[propertyName]
      );
    } else {
      return await this.quantityTakeoffOPFSService.updateEstimateItem(
        item.id,
        propertyName,
        item[propertyName]
      );
    }
  }

  /**
   * Auto-sync effect that automatically publishes takeoff data to WinEst 
   * whenever quantity takeoff data changes.
   * 
   * Trigger Events:
   * - Add/Update/Delete takeoff entries (manual or 3D)
   * - Process connect models (add/update models)
   * - Remove property changeset
   * - Grid state changes (activate property)
   * 
   * Implementation Details:
   * - debounceTime(30000): Waits 30 seconds after the last change before syncing
   *   This batches rapid consecutive changes into a single sync operation
   * - concatMap: Processes sync requests sequentially in order (no drops)
   * - retry(3): Automatically retries failed syncs up to 3 times with exponential backoff
   */
  autoPublishTakeoffData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        // Mutation events - successful add/update/delete operations
        QuantityTakeoffManagerAction.addTakeoffEntrySuccess,
        QuantityTakeoffManagerAction.updateTakeoffEntrySuccess,
        QuantityTakeoffManagerAction.takeoffEntryDeleteSuccess,
        
        // Model processing events
        QuantityTakeoffManagerAction.processConnectModelsDataSuccess,
        
        // Property changeset removal
        QuantityTakeoffManagerAction.setPropertyChangesetRemovalResult,
        
        // Grid state changes (activating properties)
        QuantityTakeoffManagerAction.setCurrentGridState
      ),
      
      // Filter: Only proceed if operation was successful
      filter((action) => {
        if ('result' in action) {
          return action.result === true;
        }
        if ('isSuccess' in action) {
          return action.isSuccess === true;
        }
        // setCurrentGridState doesn't have result/isSuccess - always proceed
        return true;
      }),
      
      // Debounce: Wait 30 seconds after last change (batches rapid edits)
      debounceTime(30000),
      
      // Get current estimate context
      withLatestFrom(this.estimatesApi.selectedEstimate$),
      
      // ConcatMap: Process requests sequentially without dropping any
      concatMap(([_, estimate]) => {
        const estimateId = estimate?.id;
        
        if (!estimateId) {
          console.warn('[Auto-Sync] No estimate selected - skipping auto-publish');
          return of(QuantityTakeoffManagerAction.autoPublishTakeoffDataFailure({
            error: new Error('No estimate selected'),
            estimateId: 'unknown'
          }));
        }
        
        // Get active columns from facade
        return this.quantityTakeoffManagerFacade.getActiveColumns$().pipe(
          switchMap((activeColumns) => {
            // Load items from OPFS with active columns
            return this.quantityTakeoffOPFSService.loadEstimateItems(activeColumns).pipe(
              switchMap((connectFileItems) => {
                // Publish to WinEst
                return this.quantityTakeoffService.publishTakeoffData(connectFileItems).pipe(
                  map((success) => {
                    if (success) {
                      console.log('[Auto-Sync] Successfully published takeoff data', { estimateId, itemCount: connectFileItems.length });
                      return QuantityTakeoffManagerAction.autoPublishTakeoffDataSuccess({ estimateId });
                    } else {
                      console.error('[Auto-Sync] Publish returned false', { estimateId });
                      return QuantityTakeoffManagerAction.autoPublishTakeoffDataFailure({
                        error: new Error('Publish returned false'),
                        estimateId
                      });
                    }
                  })
                );
              }),
              // Retry with exponential backoff on failure
              retry({
                count: 3,
                delay: (error, retryCount) => {
                  console.warn(`[Auto-Sync] Retry attempt ${retryCount} after error:`, error);
                  return timer(retryCount * 1000); // 1s, 2s, 3s delays
                }
              }),
              catchError((error) => {
                console.error('[Auto-Sync] Failed after retries', { error, estimateId });
                return of(QuantityTakeoffManagerAction.autoPublishTakeoffDataFailure({ error, estimateId }));
              })
            );
          })
        );
      })
    )
  );
}
