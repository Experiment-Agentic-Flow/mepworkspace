import { Injectable, Inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as QuantityTakeoffManagerAction from './quantity-takeoff-manager.actions';
import {
  catchError,
  concatMap,
  debounceTime,
  exhaustMap,
  filter,
  groupBy,
  map,
  mergeMap,
  retry,
  switchMap,
  take,
} from 'rxjs/operators';
import { firstValueFrom, Observable, of, timer, merge, forkJoin } from 'rxjs';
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
import { QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { TakeoffAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import {
  createSignalRHub,
  signalrHubUnstarted,
  startSignalRHub,
  stopSignalRHub,
  switchMapHubToAction,
} from 'ngrx-signalr-core';

enum DeleteTakeoffEntryStatus {
  DeleteTakeoffEntrySuccess = 'DeleteTakeoffEntrySuccess',
  DeleteTakeoffEntryFailure = 'DeleteTakeoffEntryFailure',
}

enum SaveTakeoffWithAnnotationsStatus {
  SaveTakeoffWithAnnotationsSuccess = 'SaveTakeoffWithAnnotationsSuccess',
  SaveTakeoffWithAnnotationsFailure = 'SaveTakeoffWithAnnotationsFailure',
}

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
  createSignalRHub,
  stopSignalRHub,
  signalrHubUnstarted,
};

@Injectable()
export class QuantityTakeoffManagerEffects {
  /**
   * Tracks pending async deletions to preserve parentToUpdate context for SignalR success handler.
   * Key: takeoffEntryId, Value: parentToUpdate (or undefined for parent deletions)
   * Entries are added when async deletion starts and removed on success/failure.
   */
  private readonly pendingAsyncDeletions = new Map<string, ConnectFileItem | undefined>();

  /**
   * Tracks a single pending async save operation to preserve context for SignalR success handler.
   * Only one save with annotations can be in progress at a time (UI constraint).
   * Set when async save starts and cleared on success/failure.
   */
  private pendingAsyncSave: { manualTakeoffEntries: ConnectFileItem[]; parentToUpdate?: ConnectFileItem } | null = null;

  constructor(
    private actions$: Actions,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private quantityTakeoffService: QuantityTakeoffService,
    private quantityTakeoffOPFSService: QuantityTakeoffOPFSService,
    private featureFlagsApi: FeatureFlagsApi,
    private estimatesApi: EstimatesApi,
    @Inject(QUANTITY_TAKEOFF_BASE_URI) private quantityTakeoffBaseURI: string,
    private readonly authenticateApi: AuthenticateApi,
    private readonly customerApi: CustomerApi,
    private readonly annotationsApi: AnnotationsApi
  ) {}

  highlightElements$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.rowsSelected),
      switchMap(async () => {
        const selectedRows = this.quantityTakeoffManagerFacade.selectedRows();

        if (!selectedRows?.length) {
          return QuantityTakeoffManagerAction.clearObjects3DIdentifiers();
        }

        const modelIndicesMap = await this.buildModelIndicesMap(selectedRows);
        const identifiers = this.buildIdentifiers(modelIndicesMap);

        return identifiers.length === 0
          ? QuantityTakeoffManagerAction.clearObjects3DIdentifiers()
          : QuantityTakeoffManagerAction.setObjects3DIdentifiers({ identifiers });
      })
    )
  );

  private mapModelIndices(
    referenceId: string,
    modelIndices: Array<number>,
    modelIndicesMap: Record<string, Array<number>>
  ) {
    if (!modelIndicesMap[referenceId]) {
      modelIndicesMap[referenceId] = [];
    }
    modelIndicesMap[referenceId] = [...new Set([...modelIndicesMap[referenceId], ...modelIndices])];
  }

  /**
   * Partitions selected rows into 3D parent items and 3D child elements in a single pass.
   * Rows with manual origin are excluded as they have no 3D model indices.
   */
  private filter3DRows(rows: QuantityTakeoffItem[]): {
    takeoffItems: QuantityTakeoffItem[];
    takeoffElements: QuantityTakeoffItem[];
  } {
    const takeoffItems: QuantityTakeoffItem[] = [];
    const takeoffElements: QuantityTakeoffItem[] = [];

    for (const item of rows) {
      if (item.origin !== OriginType.manual) {
        (item.parentId === null ? takeoffItems : takeoffElements).push(item);
      }
    }

    return { takeoffItems, takeoffElements };
  }

  /**
   * Builds a referenceId → modelIndices map for all selected 3D rows.
   * Parent items fetch indices asynchronously via OPFS;
   * child elements read their stored model3DItemIdIndex directly.
   */
  private async buildModelIndicesMap(selectedRows: QuantityTakeoffItem[]): Promise<Record<string, number[]>> {
    const { takeoffItems, takeoffElements } = this.filter3DRows(selectedRows);
    const modelIndicesMap: Record<string, number[]> = {};

    if (takeoffItems.length > 0) {
      const results = await firstValueFrom(
        forkJoin(
          takeoffItems.map((item) =>
            this.quantityTakeoffOPFSService.getModel3DIndicesAssociatedWithTakeoffItem$(item.id)
          )
        )
      );
      results.forEach((modelIndices, index) =>
        this.mapModelIndices(takeoffItems[index].connectFileId, modelIndices, modelIndicesMap)
      );
    }

    takeoffElements.forEach(({ connectFileId, model3DItemIdIndex }) =>
      this.mapModelIndices(connectFileId, [model3DItemIdIndex.idx], modelIndicesMap)
    );

    return modelIndicesMap;
  }

  /**
   * Converts the connectFileId → modelIndices map into the Objects3DIdentifier
   * array shape expected by the setObjects3DIdentifiers action.
   */
  private buildIdentifiers(modelIndicesMap: Record<string, number[]>): Objects3DIdentifier[] {
    return Object.entries(modelIndicesMap).map(([connectFileId, modelIndices]) => ({
      connectFileId,
      modelIndices,
    }));
  }

  removePropertyChangeset$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.removePropertyChangeset),
      switchMap((action) =>
        this.quantityTakeoffService.updateTakeoffItem(action.removePropertyChangesetRequest).pipe(
          map((result) => {
            if (!result) {
              return QuantityTakeoffManagerAction.setPropertyChangesetRemovalFailure({
                error: 'Changeset removal failed',
              });
            }
            return QuantityTakeoffManagerAction.setPropertyChangesetRemovalSuccess();
          }),
          catchError((error) => of(QuantityTakeoffManagerAction.setPropertyChangesetRemovalFailure({ error })))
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
            this.quantityTakeoffService.publishTakeoffData(connectFileItems).pipe(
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
      switchMap(({ manualTakeoffEntries, parentToUpdate }) => {
        const pendingGroups = this.annotationsApi.pendingAnnotationGroups();

        // Transform pending annotation groups to AnnotationGroupSaveObjectRequest[]
        const annotationGroupsToSave = Object.values(pendingGroups).map((group) => group as TakeoffAnnotationGroup);

        const hasAnnotations = annotationGroupsToSave.length > 0;

        // Build API request with optional annotations and groupId for async processing
        const request: ManualTakeoffBatchModificationRequest = {
          itemsToUpsert: manualTakeoffEntries,
          ...(hasAnnotations && {
            annotationGroupsToSave,
            groupId: this.getSaveTakeoffWithAnnotationsGroupId(),
          }),
        };

        return this.quantityTakeoffService.applyTakeoffChanges(request).pipe(
          switchMap(async (apiSuccess) => {
            if (!apiSuccess) {
              return QuantityTakeoffManagerAction.addTakeoffEntryFailure({
                error: new Error('Failed to add takeoff Entries'),
              });
            }

            // If annotations are present, handle async with SignalR
            if (hasAnnotations) {
              // Store context for SignalR success handler
              this.pendingAsyncSave = { manualTakeoffEntries, parentToUpdate };

              // Discard pending annotation groups from state after API confirms save was queued
              const groupIds = Object.values(pendingGroups).map((group) => (group as TakeoffAnnotationGroup).id);
              this.annotationsApi.discardPendingAnnotationGroups(groupIds);

              // Wait for SignalR event; return NO_ACTION to avoid dispatching anything yet
              return { type: 'NO_ACTION' };
            }

            // Synchronous flow (no annotations) - immediately update OPFS
            const opfsSuccess = await this.persistTakeoffEntriesToOPFS(manualTakeoffEntries, parentToUpdate);

            if (!opfsSuccess) {
              return QuantityTakeoffManagerAction.addTakeoffEntryFailure({
                error: new Error('Failed to update OPFS after adding takeoff entries'),
              });
            }

            return QuantityTakeoffManagerAction.addTakeoffEntrySuccess({ result: true });
          }),
          catchError((error) => of(QuantityTakeoffManagerAction.addTakeoffEntryFailure({ error })))
        );
      })
    )
  );

  /**
   * Persists takeoff entries to OPFS after successful API save.
   * Handles both elements (with parentId) and new parent items.
   * Performs parallel persistence of elements, new parents, and parent updates.
   * @param manualTakeoffEntries - Array of takeoff entries to persist
   * @param parentToUpdate - Optional parent item to update (when adding elements)
   * @returns Promise resolving to true if all OPFS operations succeed, false otherwise
   */
  private async persistTakeoffEntriesToOPFS(
    manualTakeoffEntries: ConnectFileItem[],
    parentToUpdate?: ConnectFileItem
  ): Promise<boolean> {
    // Separate entries by type: elements (with parentId) and new parents (without parentId or jobModelId)
    const elements = manualTakeoffEntries.filter((entry) => !!entry.parentId);
    const newParents = manualTakeoffEntries.filter((entry) => !entry.parentId && !entry.jobModelId && !parentToUpdate);

    // Persist elements and new parents in parallel
    const [elementsSuccess, newParentsSuccess, parentUpdateSuccess] = await Promise.all([
      firstValueFrom(this.quantityTakeoffOPFSService.addTakeoffEntries(elements)),
      newParents.length > 0
        ? firstValueFrom(this.quantityTakeoffOPFSService.addTakeoffEntries(newParents))
        : Promise.resolve(true),
      parentToUpdate ? this.quantityTakeoffOPFSService.replaceEstimateItem(parentToUpdate) : Promise.resolve(true),
    ]);

    // Return true only if all operations succeeded
    return elementsSuccess && newParentsSuccess && parentUpdateSuccess;
  }

  deleteTakeoffEntry$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.deleteTakeoffEntry),
      concatMap(({ itemToDelete, parentToUpdate }) => {
        // Only 3D element deletions are synchronous
        // All other deletions (manual item/element, 3D parent) are async with SignalR
        const is3DElement = itemToDelete.origin !== OriginType.manual && !!itemToDelete.parentId;

        // Determine API call based on item origin
        const apiCall$ = this.executeDeleteApiCall(itemToDelete, parentToUpdate);

        return apiCall$.pipe(
          concatMap(async (result) => {
            if (!result) {
              return QuantityTakeoffManagerAction.takeoffEntryDeleteFailure({
                error: new Error('Failed to delete takeoff entry'),
              });
            }

            // For 3D element deletions only, process synchronously
            if (is3DElement) {
              const opfsSuccess = await this.quantityTakeoffOPFSService.performTakeoffDeletion(
                itemToDelete.id,
                parentToUpdate
              );

              if (!opfsSuccess) {
                return QuantityTakeoffManagerAction.takeoffEntryDeleteFailure({
                  error: new Error('Failed to update OPFS after takeoff deletion'),
                });
              }

              return QuantityTakeoffManagerAction.takeoffEntryDeleteSuccess();
            }

            // For async deletions (manual items/elements, 3D parent):
            // API just published the message - actual deletion happens async
            // Store deletion context for SignalR success handler to access parentToUpdate
            this.pendingAsyncDeletions.set(itemToDelete.id, parentToUpdate);
            // Wait for SignalR event; return NO_ACTION to avoid dispatching anything yet
            return { type: 'NO_ACTION' };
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
        const apiCall$ = this.executeUpdateApiCall(itemToUpdate, propertyName, parentToUpdate);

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
   * Executes the appropriate deletion API call based on item origin (manual vs 3D model)
   */
  private executeDeleteApiCall(itemToDelete: ConnectFileItem, parentToUpdate?: ConnectFileItem): Observable<boolean> {
    const isManualTakeoff = itemToDelete.origin === OriginType.manual;

    if (isManualTakeoff) {
      return this.executeManualTakeoffDelete(itemToDelete, parentToUpdate);
    } else {
      return this.execute3DModelDelete(itemToDelete, parentToUpdate);
    }
  }

  /**
   * Executes API call for manual takeoff deletion using applyTakeoffChanges
   */
  private executeManualTakeoffDelete(
    itemToDelete: ConnectFileItem,
    parentToUpdate?: ConnectFileItem
  ): Observable<boolean> {
    // Only include parentToUpdate if it's a manual item (manual origin AND no jobModelId)
    const itemsToUpsert =
      parentToUpdate?.origin === OriginType.manual && !parentToUpdate.jobModelId ? [parentToUpdate] : undefined;

    const request: ManualTakeoffBatchModificationRequest = {
      jobId: this.estimatesApi.selectedEstimateId(),
      groupId: this.getDeleteTakeoffEntryGroupId(),
      idToDelete: itemToDelete.id,
      itemsToUpsert,
    };

    return this.quantityTakeoffService.applyTakeoffChanges(request);
  }

  /**
   * Executes API call for 3D model takeoff deletion using updateTakeoffItem
   */
  private execute3DModelDelete(itemToDelete: ConnectFileItem, parentToUpdate?: ConnectFileItem): Observable<boolean> {
    // Only 3D parent deletions (no parentId) need SignalR groupId for async processing
    const is3DParentDeletion = !itemToDelete.parentId;

    const deleteRequest: ChangeSetUpdateRequest = {
      id: itemToDelete.id,
      estimateId: this.estimatesApi.selectedEstimateId(),
      parentId: parentToUpdate?.id ?? null,
      isDeleted: true,
      // Include groupId only for 3D parent deletions (async with SignalR)
      ...(is3DParentDeletion && { groupId: this.getDeleteTakeoffEntryGroupId() }),
    };

    return this.quantityTakeoffService.updateTakeoffItem(deleteRequest);
  }

  /**
   * Executes the appropriate API call based on item origin (manual vs 3D model)
   */
  private executeUpdateApiCall(
    itemToUpdate: ConnectFileItem,
    propertyName: string,
    parentToUpdate?: ConnectFileItem
  ): Observable<boolean> {
    const isManualTakeoff = itemToUpdate.origin === OriginType.manual;

    if (isManualTakeoff) {
      return this.executeManualTakeoffUpdate(itemToUpdate, propertyName, parentToUpdate);
    } else {
      return this.execute3DModelUpdate(itemToUpdate, propertyName);
    }
  }

  /**
   * Executes API call for manual takeoff updates using applyTakeoffChanges
   */
  private executeManualTakeoffUpdate(
    itemToUpdate: ConnectFileItem,
    propertyName: string,
    parentToUpdate?: ConnectFileItem
  ): Observable<boolean> {
    const request: ManualTakeoffBatchModificationRequest = {
      itemPatches: [
        {
          id: itemToUpdate.id,
          field: propertyName,
          updatedValue: itemToUpdate[propertyName],
        },
      ],
    };

    // If a parent exists with a manual origin (and no jobModelId), include it for updates (element edits)
    if (parentToUpdate?.origin === OriginType.manual && !parentToUpdate.jobModelId) {
      request.itemPatches.push({
        id: parentToUpdate.id,
        field: propertyName,
        updatedValue: parentToUpdate[propertyName],
      });
    }

    return this.quantityTakeoffService.applyTakeoffChanges(request);
  }

  /**
   * Executes API call for 3D model takeoff updates using updateTakeoffItem
   * Note: The 3D model API expects all changeset values as serialized strings,
   * unlike the manual takeoff API which accepts typed primitives
   */
  private execute3DModelUpdate(itemToUpdate: ConnectFileItem, propertyName: string): Observable<boolean> {
    const propertyValue = itemToUpdate[propertyName];
    const rawValue = this.extractPrimitiveValue(propertyValue);

    const serializedValue =
      rawValue === null ? null : typeof rawValue === 'string' ? rawValue : JSON.stringify(rawValue);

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
  private async updateItemInOPFS(item: ConnectFileItem, propertyName: string, isElement: boolean): Promise<boolean> {
    if (isElement) {
      return await this.quantityTakeoffOPFSService.updateEstimateElement(
        item.id,
        item.parentId,
        propertyName,
        item[propertyName]
      );
    } else {
      return await this.quantityTakeoffOPFSService.updateEstimateItem(item.id, propertyName, item[propertyName]);
    }
  }

  /**
   * Automatically syncs takeoff data to WinEst after changes with independent timers per estimate.
   *
   * Behavior:
   * - Triggers on add/update/delete, model processing, changeset removal, grid state changes
   * - Each estimate gets independent 30-second debounce timer
   * - Batches rapid edits into single sync per estimate
   * - Retries up to 3 times with exponential backoff (1s, 2s, 3s)
   * - Cancels stale syncs if new changes arrive (always publishes latest data)
   *
   * Example: Editing multiple estimates simultaneously
   * t=0s:  Edit Estimate A → Start timer A (30s)
   * t=15s: Edit Estimate B → Start timer B (30s, independent from A)
   * t=30s: Sync A completes
   * t=45s: Sync B completes
   */
  autoPublishTakeoffData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        // Mutation events - successful add/update/delete operations
        QuantityTakeoffManagerAction.addTakeoffEntrySuccess,
        QuantityTakeoffManagerAction.updateTakeoffEntrySuccess,
        QuantityTakeoffManagerAction.takeoffEntryDeleteSuccess,

        // Model processing events - add/update models
        QuantityTakeoffManagerAction.processConnectModelsDataSuccess,

        // Property changeset removal
        QuantityTakeoffManagerAction.setPropertyChangesetRemovalSuccess,

        // Grid state changes (activating properties)
        QuantityTakeoffManagerAction.setCurrentGridState
      ),

      // Capture estimate ID IMMEDIATELY when action fires
      map(() => this.estimatesApi.selectedEstimateId()),

      // Filter: Skip if no estimate selected
      filter((estimateId) => {
        const hasEstimate = !!estimateId;
        if (!hasEstimate) {
          console.warn('[Auto-Sync] No estimate selected - skipping auto-publish');
        }
        return hasEstimate;
      }),

      // Group by estimate ID - creates independent observable stream per estimate
      // Each estimate gets its own debounce timer and sync queue
      groupBy((estimateId) => estimateId),

      // Process each estimate group independently
      mergeMap((estimateGroup$) =>
        estimateGroup$.pipe(
          // Debounce: Wait 30 seconds after last change for THIS estimate
          // Independent timer per estimate - editing estimate B doesn't reset estimate A's timer
          debounceTime(30000),

          // SwitchMap: Cancel in-flight syncs and start fresh with latest data
          // Safe because we always load fresh data from OPFS; latest sync has most current state
          switchMap((estimateId) => {
            // Get active columns from grid state
            return this.getActiveColumns$().pipe(
              switchMap((activeColumns) => {
                // Load items from OPFS for the specific estimate
                return this.quantityTakeoffOPFSService.loadEstimateItems(activeColumns, estimateId).pipe(
                  switchMap((connectFileItems) => {
                    // Publish to WinEst for the specific estimate
                    return this.quantityTakeoffService.publishTakeoffData(connectFileItems, estimateId).pipe(
                      map((success) => {
                        if (success) {
                          return QuantityTakeoffManagerAction.autoPublishTakeoffDataSuccess({ estimateId });
                        } else {
                          return QuantityTakeoffManagerAction.autoPublishTakeoffDataFailure({
                            error: new Error('Publish returned false'),
                            estimateId,
                          });
                        }
                      })
                    );
                  }),
                  // Retry with exponential backoff on failure
                  retry({
                    count: 3,
                    delay: (error, retryCount) => timer(retryCount * 1000), // 1s, 2s, 3s delays
                  }),
                  catchError((error) =>
                    of(QuantityTakeoffManagerAction.autoPublishTakeoffDataFailure({ error, estimateId }))
                  )
                );
              })
            );
          })
        )
      )
    )
  );

  /**
   * Retrieves the list of active column names from the current grid state.
   * Includes required columns (id, jobModelId, estimateId) plus active grid columns.
   * Filters out internal columns (documentName, origin, rowSelector) that shouldn't be published.
   * Private helper method used by auto-sync effect to determine which columns to publish.
   * @returns Observable that emits an array of active column names
   */
  private getActiveColumns$(): Observable<string[]> {
    return this.quantityTakeoffManagerFacade.getCurrentGridState$.pipe(
      take(1),
      map((gridState) => {
        const requiredColumns = ['id', 'jobModelId', 'estimateId'];

        if (!gridState?.columns) {
          return requiredColumns;
        }

        const activeColumns = gridState.columns
          .filter((col) => col.name !== 'documentName' && col.name !== 'origin' && col.name !== 'rowSelector')
          .map((col: any) => col.name);

        return [...requiredColumns, ...activeColumns];
      })
    );
  }

  /**
   * Generates the SignalR group ID for delete takeoff entry notifications.
   * Group ID format: {customerId}_{userId}_{estimateId}_DELETE_TAKEOFF_ENTRY
   * Used to ensure clients only receive notifications for their own operations.
   * @returns The formatted group ID string
   */
  private getDeleteTakeoffEntryGroupId(): string {
    return `${this.customerApi.selectedCustomerId()}_${this.authenticateApi.userId()}_${this.estimatesApi.selectedEstimateId()}_DELETE_TAKEOFF_ENTRY`;
  }

  /**
   * Configures the SignalR hub connection for delete takeoff entry operations.
   * Returns hub configuration with URL including groupId query parameter for automatic group joining.
   * @returns Object containing hub URL and hub name for SignalR connection
   */
  private getDeleteTakeoffEntryHub(): any {
    const groupId = this.getDeleteTakeoffEntryGroupId();
    return {
      url: `${this.quantityTakeoffBaseURI}/deletetakeoffentryhub?groupId=${groupId}`,
      hubName: 'DeleteTakeoffEntryHub',
      options: { automaticReconnect: true },
    };
  }

  /**
   * Generates the SignalR group ID for save takeoff with annotations notifications.
   * Group ID format: {customerId}_{userId}_{estimateId}_SAVE_TAKEOFF_WITH_ANNOTATIONS
   * Used to ensure clients only receive notifications for their own operations.
   * @returns The formatted group ID string
   */
  private getSaveTakeoffWithAnnotationsGroupId(): string {
    return `${this.customerApi.selectedCustomerId()}_${this.authenticateApi.userId()}_${this.estimatesApi.selectedEstimateId()}_SAVE_TAKEOFF_WITH_ANNOTATIONS`;
  }

  /**
   * Configures the SignalR hub connection for save takeoff with annotations operations.
   * Returns hub configuration with URL including groupId query parameter for automatic group joining.
   * @returns Object containing hub URL and hub name for SignalR connection
   */
  private getSaveTakeoffWithAnnotationsHub(): any {
    const groupId = this.getSaveTakeoffWithAnnotationsGroupId();
    return {
      url: `${this.quantityTakeoffBaseURI}/savetakeoffwithannotationshub?groupId=${groupId}`,
      hubName: 'SaveTakeoffWithAnnotationsHub',
      options: { automaticReconnect: true },
    };
  }

  /**
   * Creates SignalR hub connection for delete takeoff entry notifications.
   * Establishes real-time connection to receive success/failure events from backend.
   * Uses automatic reconnection to handle temporary network issues.
   */
  createDeleteTakeoffEntryConnection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.createDeleteTakeoffEntrySignalRConnection),
      map(() => {
        return ngrxSignalr.createSignalRHub({
          ...this.getDeleteTakeoffEntryHub(),
        });
      })
    )
  );

  /**
   * Disconnects from the delete takeoff entry SignalR hub.
   */
  disconnectDeleteTakeoffEntry$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.disconnectDeleteTakeoffEntrySignalR),
      map(() => {
        return of(ngrxSignalr.stopSignalRHub(this.getDeleteTakeoffEntryHub()));
      }),
      concatMap((action$) => action$)
    )
  );

  /**
   * Listens to events from the delete takeoff entry SignalR hub.
   * Sets up event listeners for success and failure notifications.
   * Starts the hub after setting up event listeners.
   */
  listenToDeleteTakeoffEntryEvents$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ngrxSignalr.signalrHubUnstarted),
      filter((action) => action.hubName === this.getDeleteTakeoffEntryHub().hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onDeleteTakeoffEntrySuccess$ = hub.on(DeleteTakeoffEntryStatus.DeleteTakeoffEntrySuccess).pipe(
          map((takeoffEntryId: string) => {
            return QuantityTakeoffManagerAction.deleteTakeoffEntrySignalRSuccess({ takeoffEntryId });
          })
        );

        const onDeleteTakeoffEntryFailure$ = hub.on(DeleteTakeoffEntryStatus.DeleteTakeoffEntryFailure).pipe(
          map((errorMessage: string) => {
            return QuantityTakeoffManagerAction.deleteTakeoffEntrySignalRFailure({ errorMessage });
          })
        );

        return merge(onDeleteTakeoffEntrySuccess$, onDeleteTakeoffEntryFailure$, of(ngrxSignalr.startSignalRHub(hub)));
      })
    )
  );

  /**
   * Handles successful delete takeoff entry SignalR notification.
   * Handles all async deletions: manual items, manual elements, and 3D parents.
   * Retrieves parentToUpdate from pending deletions map for OPFS cleanup.
   */
  handleDeleteTakeoffEntrySignalRSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.deleteTakeoffEntrySignalRSuccess),
      concatMap(async ({ takeoffEntryId }) => {
        // Retrieve and remove parentToUpdate context stored when deletion was initiated
        const parentToUpdate = this.pendingAsyncDeletions.get(takeoffEntryId);
        this.pendingAsyncDeletions.delete(takeoffEntryId);

        // Async deletion confirmed by backend - perform OPFS cleanup
        // For element deletions: parentToUpdate contains reaggregated parent values
        // For parent deletions: parentToUpdate is undefined
        const opfsSuccess = await this.quantityTakeoffOPFSService.performTakeoffDeletion(
          takeoffEntryId,
          parentToUpdate
        );

        if (!opfsSuccess) {
          return QuantityTakeoffManagerAction.takeoffEntryDeleteFailure({
            error: new Error('Failed to update OPFS after SignalR delete confirmation'),
          });
        }

        return QuantityTakeoffManagerAction.takeoffEntryDeleteSuccess();
      }),
      catchError((error) => of(QuantityTakeoffManagerAction.takeoffEntryDeleteFailure({ error })))
    )
  );

  /**
   * Handles failed delete takeoff entry SignalR notification.
   * Dispatches failure action with error message from backend.
   */
  handleDeleteTakeoffEntrySignalRFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.deleteTakeoffEntrySignalRFailure),
      map(({ errorMessage }) => {
        return QuantityTakeoffManagerAction.takeoffEntryDeleteFailure({
          error: new Error(`SignalR Delete Failed: ${errorMessage}`),
        });
      })
    )
  );

  /**
   * Creates SignalR hub connection for save takeoff with annotations notifications.
   * Establishes real-time connection to receive success/failure events from backend.
   * Uses automatic reconnection to handle temporary network issues.
   */
  createSaveTakeoffWithAnnotationsConnection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.createSaveTakeoffWithAnnotationsSignalRConnection),
      map(() => {
        return ngrxSignalr.createSignalRHub({
          ...this.getSaveTakeoffWithAnnotationsHub(),
        });
      })
    )
  );

  /**
   * Disconnects from the save takeoff with annotations SignalR hub.
   */
  disconnectSaveTakeoffWithAnnotations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.disconnectSaveTakeoffWithAnnotationsSignalR),
      map(() => {
        return of(ngrxSignalr.stopSignalRHub(this.getSaveTakeoffWithAnnotationsHub()));
      }),
      concatMap((action$) => action$)
    )
  );

  /**
   * Listens to events from the save takeoff with annotations SignalR hub.
   * Sets up event listeners for success and failure notifications.
   * Starts the hub after setting up event listeners.
   */
  listenToSaveTakeoffWithAnnotationsEvents$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ngrxSignalr.signalrHubUnstarted),
      filter((action) => action.hubName === this.getSaveTakeoffWithAnnotationsHub().hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onSaveTakeoffWithAnnotationsSuccess$ = hub
          .on(SaveTakeoffWithAnnotationsStatus.SaveTakeoffWithAnnotationsSuccess)
          .pipe(
            map((takeoffEntryIds: string[]) => {
              return QuantityTakeoffManagerAction.saveTakeoffWithAnnotationsSignalRSuccess({ takeoffEntryIds });
            })
          );

        const onSaveTakeoffWithAnnotationsFailure$ = hub
          .on(SaveTakeoffWithAnnotationsStatus.SaveTakeoffWithAnnotationsFailure)
          .pipe(
            map((errorMessage: string) => {
              return QuantityTakeoffManagerAction.saveTakeoffWithAnnotationsSignalRFailure({ errorMessage });
            })
          );

        return merge(
          onSaveTakeoffWithAnnotationsSuccess$,
          onSaveTakeoffWithAnnotationsFailure$,
          of(ngrxSignalr.startSignalRHub(hub))
        );
      })
    )
  );

  /**
   * Handles successful save takeoff with annotations SignalR notification.
   * Retrieves save context from pending map and performs OPFS update.
   */
  handleSaveTakeoffWithAnnotationsSignalRSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.saveTakeoffWithAnnotationsSignalRSuccess),
      concatMap(async () => {
        // Retrieve and clear pending save context
        const saveContext = this.pendingAsyncSave;
        this.pendingAsyncSave = null;

        if (!saveContext) {
          return QuantityTakeoffManagerAction.addTakeoffEntryFailure({
            error: new Error('Save context not found for SignalR success notification'),
          });
        }

        const { manualTakeoffEntries, parentToUpdate } = saveContext;

        // Perform OPFS persistence for the saved entries
        const opfsSuccess = await this.persistTakeoffEntriesToOPFS(manualTakeoffEntries, parentToUpdate);

        if (!opfsSuccess) {
          return QuantityTakeoffManagerAction.addTakeoffEntryFailure({
            error: new Error('Failed to update OPFS after SignalR save confirmation'),
          });
        }

        return QuantityTakeoffManagerAction.addTakeoffEntrySuccess({ result: true });
      }),
      catchError((error) => of(QuantityTakeoffManagerAction.addTakeoffEntryFailure({ error })))
    )
  );

  /**
   * Handles failed save takeoff with annotations SignalR notification.
   * Dispatches failure action with error message from backend.
   */
  handleSaveTakeoffWithAnnotationsSignalRFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.saveTakeoffWithAnnotationsSignalRFailure),
      map(({ errorMessage }) => {
        return QuantityTakeoffManagerAction.addTakeoffEntryFailure({
          error: new Error(`SignalR Save Failed: ${errorMessage}`),
        });
      })
    )
  );
}
