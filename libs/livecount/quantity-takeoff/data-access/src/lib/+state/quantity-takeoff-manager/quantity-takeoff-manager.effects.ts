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
import { Guid } from 'guid-typescript';
import { DeleteTakeoffEntriesRequest, DeletionType, TakeoffEntryIdentifier } from '../../models/delete-takeoff-entries-request';
import { CustomPropertiesService } from '../../services/custom-properties.service';
import { CustomPropertiesFacade } from '../custom-properties/custom-properties.facade';

enum DeleteTakeoffEntriesStatus {
  DeleteTakeoffEntriesSuccess = 'DeleteTakeoffEntriesSuccess',
  DeleteTakeoffEntriesFailure = 'DeleteTakeoffEntriesFailure',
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
   * Tracks pending async deletion operations awaiting SignalR confirmation.
   * Keyed by transactionId, stores the deletion context (parent item IDs, element IDs with their parents,
   * and updated parent items) needed to perform OPFS cleanup once the backend confirms success.
   */
  private readonly pendingAsyncDeletions = new Map<
    string,
    {
      itemsToDelete: string[];
      elementsToDelete: { id: string; parentId: string }[];
      updatedParents: ConnectFileItem[];
    }
  >();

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
    private readonly annotationsApi: AnnotationsApi,
    private readonly customPropertiesService: CustomPropertiesService,
    private readonly customPropertiesFacade: CustomPropertiesFacade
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
      parentToUpdate ? this.quantityTakeoffOPFSService.replaceEstimateItems(parentToUpdate) : Promise.resolve(true),
    ]);

    // Return true only if all operations succeeded
    return elementsSuccess && newParentsSuccess && parentUpdateSuccess;
  }

  deleteTakeoffEntries$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.deleteTakeoffEntries),
      switchMap(({ entriesToDelete, updatedParents }) => {
        const estimateId = this.estimatesApi.selectedEstimateId();
        const groupId = this.getDeleteTakeoffEntriesGroupId();
        const transactionId = Guid.create().toString();

        this.registerPendingDeletion(transactionId, entriesToDelete, updatedParents);

        const request = this.buildDeleteTakeoffEntriesRequest(
          entriesToDelete,
          updatedParents,
          estimateId,
          groupId,
          transactionId
        );

        return this.quantityTakeoffService.deleteTakeoffEntries(request).pipe(
          map(() => ({ type: 'NO_ACTION' })), // Actual success/failure handled via SignalR
          catchError((error) => of(QuantityTakeoffManagerAction.deleteTakeoffEntriesFailure({ error })))
        );
      })
    )
  );

  /**
   * Registers a pending deletion in the async deletions map for later OPFS cleanup.
   * Separates parent items (no parentId) from elements (with parentId) and stores them by transactionId.
   * @param transactionId - Unique identifier linking the API call to the SignalR notification
   * @param entriesToDelete - All items being deleted (parents and elements)
   * @param updatedParents - Parent items that need their counts updated after deletion
   */
  private registerPendingDeletion(
    transactionId: string,
    entriesToDelete: ConnectFileItem[],
    updatedParents: ConnectFileItem[]
  ): void {
    this.pendingAsyncDeletions.set(transactionId, {
      itemsToDelete: entriesToDelete.filter((item) => !item.parentId).map((item) => item.id!),
      elementsToDelete: entriesToDelete
        .filter((item) => !!item.parentId)
        .map((item) => ({ id: item.id!, parentId: item.parentId! })),
      updatedParents,
    });
  }

  /**
   * Builds the DeleteTakeoffEntriesRequest from the items to delete and request metadata.
   * Groups items by deletion type (ManualTakeoff vs ChangeSet) based on their origin.
   * @param entriesToDelete - All items being deleted
   * @param updatedParents - Parent items requiring manual-origin updates after deletion
   * @param estimateId - Target estimate ID
   * @param groupId - SignalR group ID for routing backend notifications
   * @param transactionId - Unique transaction identifier for correlating the SignalR response
   * @returns Fully constructed DeleteTakeoffEntriesRequest
   */
  private buildDeleteTakeoffEntriesRequest(
    entriesToDelete: ConnectFileItem[],
    updatedParents: ConnectFileItem[],
    estimateId: string,
    groupId: string,
    transactionId: string
  ): DeleteTakeoffEntriesRequest {
    const groupedDeletions = new Map<DeletionType, TakeoffEntryIdentifier[]>();
    for (const item of entriesToDelete) {
      const type = item.origin === OriginType.manual ? DeletionType.ManualTakeoff : DeletionType.ChangeSet;
      const identifiers = groupedDeletions.get(type) || [];
      identifiers.push({ id: item.id!, parentId: item.parentId ?? '' });
      groupedDeletions.set(type, identifiers);
    }
    const deletionEntries = Array.from(groupedDeletions.entries()).map(([deletionType, takeoffEntryIdentifiers]) => ({
      deletionType,
      takeoffEntryIdentifiers,
    }));

    return {
      estimateId,
      deletionEntries,
      updatedParents: updatedParents.filter((parent) => parent.origin === OriginType.manual),
      groupId,
      transactionId,
    };
  }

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
    }

    // For 3D model elements (not parent rows), check if property is a custom property
    const isElement = !!itemToUpdate.parentId;
    if (isElement && this.isCustomProperty(propertyName)) {
      return this.executeCustomPropertyUpdate(itemToUpdate, propertyName);
    }

    return this.execute3DModelUpdate(itemToUpdate, propertyName);
  }

  /**
   * Checks if a property name corresponds to a custom property
   */
  private isCustomProperty(propertyName: string): boolean {
    const customProperties = this.customPropertiesFacade.customProperties();
    return customProperties.some((cp) => cp.id === propertyName);
  }

  /**
   * Executes API call to save custom property value to PSet service
   */
  private executeCustomPropertyUpdate(itemToUpdate: ConnectFileItem, propertyName: string): Observable<boolean> {
    // Extract element ID from item ID (format: modelId_elementId → elementId)
    const elementId = this.extractElementId(itemToUpdate.id!);
    const propertyValue = this.extractPrimitiveValue(itemToUpdate[propertyName]);

    return this.customPropertiesService.patchCustomPropertyData(elementId, propertyName, propertyValue);
  }

  /**
   * Extracts the element ID from a composite item ID
   * Item IDs are formatted as "modelId_elementId" — we need just the elementId part
   */
  private extractElementId(itemId: string): string {
    const underscoreIndex = itemId.indexOf('_');
    if (underscoreIndex !== -1) {
      return itemId.slice(underscoreIndex + 1);
    }
    return itemId;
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
          id: itemToUpdate.id!,
          field: propertyName,
          updatedValue: itemToUpdate[propertyName],
        },
      ],
    };

    // If a parent exists with a manual origin (and no jobModelId), include it for updates (element edits)
    if (parentToUpdate?.origin === OriginType.manual && !parentToUpdate.jobModelId) {
      request.itemPatches!.push({
        id: parentToUpdate.id!,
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
      id: itemToUpdate.id!,
      estimateId: itemToUpdate.estimateId!,
      parentId: itemToUpdate.parentId ?? null,
      changeset: {
        fieldName: propertyName,
        value: serializedValue!,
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
        itemToUpdate.id!,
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
        parentToUpdate.id!,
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
        item.id!,
        item.parentId!,
        propertyName,
        item[propertyName]
      );
    } else {
      return await this.quantityTakeoffOPFSService.updateEstimateItem(item.id!, propertyName, item[propertyName]);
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
        QuantityTakeoffManagerAction.deleteTakeoffEntriesSuccess,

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
   * Generates the SignalR group ID for delete takeoff entries notifications.
   * Group ID format: {customerId}_{userId}_{estimateId}_DELETE_TAKEOFF_ENTRIES
   * Used to ensure clients only receive notifications for their own operations.
   * @returns The formatted group ID string
   */
  private getDeleteTakeoffEntriesGroupId(): string {
    return `${this.customerApi.selectedCustomerId()}_${this.authenticateApi.userId()}_${this.estimatesApi.selectedEstimateId()}_DELETE_TAKEOFF_ENTRIES`;
  }

  /**
   * Configures the SignalR hub connection for delete takeoff entries operations.
   * Returns hub configuration with URL including groupId query parameter for automatic group joining.
   * @returns Object containing hub URL and hub name for SignalR connection
   */
  private getDeleteTakeoffEntriesHub(): any {
    const groupId = this.getDeleteTakeoffEntriesGroupId();
    return {
      url: `${this.quantityTakeoffBaseURI}/deletetakeoffentrieshub?groupId=${groupId}`,
      hubName: 'DeleteTakeoffEntriesHub',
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
   * Creates SignalR hub connection for delete takeoff entries notifications.
   * Establishes real-time connection to receive success/failure events from backend.
   * Uses automatic reconnection to handle temporary network issues.
   */
  createDeleteTakeoffEntriesConnection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.createDeleteTakeoffEntriesSignalRConnection),
      map(() => {
        return ngrxSignalr.createSignalRHub({
          ...this.getDeleteTakeoffEntriesHub(),
        });
      })
    )
  );

  /**
   * Disconnects from the delete takeoff entries SignalR hub.
   */
  disconnectDeleteTakeoffEntries$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.disconnectDeleteTakeoffEntriesSignalR),
      map(() => {
        return of(ngrxSignalr.stopSignalRHub(this.getDeleteTakeoffEntriesHub()));
      }),
      concatMap((action$) => action$)
    )
  );

  /**
   * Listens to events from the delete takeoff entries SignalR hub.
   * Sets up event listeners for success and failure notifications.
   * Starts the hub after setting up event listeners.
   */
  listenToDeleteTakeoffEntriesEvents$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ngrxSignalr.signalrHubUnstarted),
      filter((action) => action.hubName === this.getDeleteTakeoffEntriesHub().hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onDeleteTakeoffEntriesSuccess$ = hub.on(DeleteTakeoffEntriesStatus.DeleteTakeoffEntriesSuccess).pipe(
          map((transactionId: string) => {
            return QuantityTakeoffManagerAction.deleteTakeoffEntriesSignalRSuccess({ transactionId });
          })
        );

        const onDeleteTakeoffEntriesFailure$ = hub.on(DeleteTakeoffEntriesStatus.DeleteTakeoffEntriesFailure).pipe(
          map((errorMessage: string) => {
            return QuantityTakeoffManagerAction.deleteTakeoffEntriesSignalRFailure({
              error: new Error(`SignalR Delete Failed: ${errorMessage}`),
            });
          })
        );

        return merge(
          onDeleteTakeoffEntriesSuccess$,
          onDeleteTakeoffEntriesFailure$,
          of(ngrxSignalr.startSignalRHub(hub))
        );
      })
    )
  );

  /**
   * Handles successful delete takeoff entries SignalR notification.
   * Handles all async deletions: manual items, manual elements, and 3D parents.
   * Retrieves pending deletion context (items, elements, updated parents) by transactionId for OPFS cleanup.
   */
  handleDeleteTakeoffEntriesSignalRSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.deleteTakeoffEntriesSignalRSuccess),
      concatMap(async ({ transactionId }) => {
        // Retrieve and remove pending deletion context stored when deletion was initiated
        const { itemsToDelete, elementsToDelete, updatedParents } = this.pendingAsyncDeletions.get(transactionId)!;
        this.pendingAsyncDeletions.delete(transactionId);

        const opfsSuccess = await this.quantityTakeoffOPFSService.deleteTakeoffEntriesFromOPFS(
          itemsToDelete,
          elementsToDelete,
          updatedParents
        );

        if (!opfsSuccess) {
          return QuantityTakeoffManagerAction.deleteTakeoffEntriesFailure({
            error: new Error('Failed to update OPFS after SignalR delete confirmation'),
          });
        }

        return QuantityTakeoffManagerAction.deleteTakeoffEntriesSuccess();
      }),
      catchError((error) => of(QuantityTakeoffManagerAction.deleteTakeoffEntriesFailure({ error })))
    )
  );

  /**
   * Handles failed delete takeoff entries SignalR notification.
   * Dispatches failure action with error from backend.
   */
  handleDeleteTakeoffEntriesSignalRFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuantityTakeoffManagerAction.deleteTakeoffEntriesSignalRFailure),
      map(({ error }) => {
        return QuantityTakeoffManagerAction.deleteTakeoffEntriesFailure({ error });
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
