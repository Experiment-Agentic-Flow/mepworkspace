import { DestroyRef, Inject, inject, Injectable, OnDestroy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, Subject, from, of, forkJoin, firstValueFrom } from 'rxjs';
import { map, catchError, switchMap, filter, distinctUntilChanged } from 'rxjs/operators';

/**
 * Simple UUID generator that works in both browser and test environments
 * - Replaces the need for problematic imports that Jest may not resolve
 * - Generates a version 4 UUID as per RFC 4122
 */
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

import {
  DataProcessorMessage,
  DataProcessorMessageType,
  ProcessConnectFileDataResponse,
  DownloadAndProcessConnectFileDataRequest,
  ProjectFieldsRequest,
  ProjectFieldsResponse,
  InitResponse,
  RecomputeItemPropertiesRequest,
  RecomputeItemPropertiesResponse,
  RecomputedPropertyValues,
  ApplyMergePropertyToExistingItemsRequest,
  ApplyMergePropertyToExistingItemsResponse,
  CheckMergePropertyConflictsRequest,
  CheckMergePropertyConflictsResponse,
  AssembleMergedItemRequest,
  AssembleMergedItemResponse,
} from '../models/data-processor';
import { ConnectFileItem } from '../models/connect-file-data.interface';
import {
  ElementCustomPropertyValues,
  isQuantitativeProperty,
  MergedPropertySourceDetail,
  IMergedTakeoffItem,
  MergePropertiesDetail,
  PropertyDetail,
  PropertyResetRequest,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { CustomPropertiesFacade } from '../+state/custom-properties/custom-properties.facade';
import { CustomPropertiesService } from './custom-properties.service';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { OPFSService } from './opfs.service';
import { createDataProcessorWorker } from '../utils/data-processor-worker.util';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MergePropertiesFacade } from '../+state/merge-properties/merge-properties.facade';

/**
 * Quantity Takeoff OPFS Service
 * Provides an interface to interact with the OPFS for file operations
 * and the data processor worker for CPU-intensive processing
 */
@Injectable()
export class QuantityTakeoffOPFSService implements OnDestroy {
  private dataProcessorWorker: Worker | null = null;
  private pendingRequests = new Map<string, Subject<unknown>>();
  private readonly destroyRef = inject(DestroyRef);

  /**
   * Getter to always retrieve the current selected estimate ID
   * This ensures we always work with the most up-to-date estimate
   */
  private get estimateId(): string {
    return this.estimatesApi.selectedEstimateId();
  }

  constructor(
    private estimatesApi: EstimatesApi,
    private opfsService: OPFSService,
    private featureFlagsApi: FeatureFlagsApi,
    @Inject(QUANTITY_TAKEOFF_BASE_URI) private quantityTakeoffBaseUri: string,
    private authenticateApi: AuthenticateApi,
    private customPropertiesService: CustomPropertiesService,
    private customPropertiesFacade: CustomPropertiesFacade,
    private mergePropertiesFacade: MergePropertiesFacade
  ) {
    this.featureFlagsApi.featureFlagData$
      .pipe(
        map((flags) => !!flags?.LC_3dQuantityTakeoff),
        filter(Boolean),
        distinctUntilChanged(),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        this.initializeOPFS();
        this.initializeWorker();
      });
  }

  /**
   * Initialize OPFS directly in the service
   */
  private async initializeOPFS(): Promise<void> {
    try {
      await this.opfsService.initialize();
    } catch (error) {
      console.error('Error initializing OPFS:', error);
    }
  }

  /**
   * Initialize worker for data processing
   */
  private initializeWorker(): void {
    if (typeof Worker === 'undefined') {
      console.error('Web workers are not supported in this environment');
      return;
    }

    // Use the utility function to create the worker
    this.dataProcessorWorker = createDataProcessorWorker();

    if (!this.dataProcessorWorker) {
      console.error('Failed to create data processor worker');
      return;
    }

    // Listen for messages from the worker
    this.dataProcessorWorker.onmessage = ({ data }: MessageEvent<DataProcessorMessage>) => {
      // Handle response for a specific request
      if (data.requestId && this.pendingRequests.has(data.requestId)) {
        const subject = this.pendingRequests.get(data.requestId)! as Subject<unknown>;

        if (data.type === DataProcessorMessageType.Error) {
          subject.error(data.payload);
        } else {
          subject.next(data.payload);
          subject.complete();
        }

        this.pendingRequests.delete(data.requestId);
      }
    };

    // Handle worker errors
    this.dataProcessorWorker.onerror = (error) => {
      console.error('Data processor worker error:', error);
    };

    // Send initialization message to the worker
    this.sendToDataProcessor<InitResponse>(DataProcessorMessageType.Init)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          console.log('Data processor initialized:', result);
        },
        error: (err) => console.error('Failed to initialize data processor:', err),
      });
  }

  /**
   * Send a message to the data processor worker and get a response
   * @template TResponse - The expected response type
   * @template TRequest - The request payload type
   * @param type - The message type to send
   * @param payload - The typed request payload
   * @returns Observable of the typed response
   */
  private sendToDataProcessor<TResponse, TRequest = unknown>(
    type: DataProcessorMessageType,
    payload?: TRequest
  ): Observable<TResponse> {
    if (!this.dataProcessorWorker) {
      return of(null as unknown as TResponse).pipe(
        catchError(() => {
          throw new Error('Data processor worker not initialized');
        })
      );
    }

    // Create a unique ID for this request
    const requestId = generateUUID();

    // Create a subject to handle the response
    const responseSubject = new Subject<TResponse>();
    // Store with proper type casting - the map stores unknown, but we know the actual type
    this.pendingRequests.set(requestId, responseSubject as Subject<unknown>);

    // Send the message to the worker
    const message: DataProcessorMessage = { type, payload, requestId };
    this.dataProcessorWorker.postMessage(message);

    // Return observable that will resolve with the response
    return responseSubject.asObservable();
  }

  /**
   * Save connect file data to OPFS
   * @param connectFileId The ID of the connect file to save
   * @param versionId The Trimble Connect version ID (null for legacy models)
   * @param connectFileData The connect file data to save
   * @returns Observable of the save operation result
   */
  saveConnectFile(
    connectFileId: string,
    versionId: string | null,
    connectFileData: ConnectFileItem[]
  ): Observable<boolean> {
    return from(this.opfsService.saveConnectFileData(connectFileId, versionId, connectFileData));
  }

  /**
   * Check if a connect file exists in OPFS
   * @param connectFileId The ID of the connect file to check
   * @param versionId The Trimble Connect version ID (null for legacy models)
   * @returns Observable<boolean> indicating whether the connect file exists
   */
  checkConnectFileExists(connectFileId: string, versionId: string | null): Observable<boolean> {
    return from(this.opfsService.connectFileExists(connectFileId, versionId));
  }

  deleteEstimateSubDirectory(): Observable<boolean> {
    return from(this.opfsService.eraseEstimateData(this.estimateId));
  }

  /**
   * Save estimate items (parent items) to OPFS
   * @param estimateId The ID of the estimate
   * @param items The parent items to save
   * @returns Observable of boolean indicating whether the save operation was successful
   */
  saveEstimateItems(estimateId: string, items: ConnectFileItem[]): Observable<boolean> {
    return from(this.opfsService.saveEstimateItems(estimateId, items));
  }

  /**
   * Load estimate items (parent items) from OPFS
   * @param projectFields Optional array of field names to include in the result (projection)
   * @param estimateId Optional estimate ID (defaults to currently selected estimate)
   * @returns Observable of the loaded parent items
   */
  loadEstimateItems(projectFields?: (keyof ConnectFileItem)[], estimateId?: string): Observable<ConnectFileItem[]> {
    const targetEstimateId = estimateId ?? this.estimateId;
    return from(this.opfsService.loadEstimateItems(targetEstimateId)).pipe(
      switchMap((items) => {
        // If no projection needed or no items to process, return as-is
        if (!projectFields?.length || !items.length) {
          return of(items);
        }
        // Project fields using the worker
        return this.projectItemFields(items, projectFields);
      })
    );
  }

  /**
   * Load estimate elements (child items) from OPFS for a specific parent
   * @param parentId Required parent ID to load elements for
   * @param projectFields Optional array of field names to include in the result (projection)
   * @returns Observable of the loaded child items
   */
  loadEstimateElementsByParentId(
    parentId: string,
    projectFields?: (keyof ConnectFileItem)[]
  ): Observable<ConnectFileItem[]> {
    if (!parentId) {
      console.error('ParentId is required for loadEstimateElementsByParentId');
      return of([]);
    }

    return from(this.opfsService.loadEstimateElementsForParent(this.estimateId, parentId)).pipe(
      switchMap((elements) => {
        // If no projection needed or no elements to process, return as-is
        if (!projectFields?.length || !elements.length) {
          return of(elements);
        }
        // Project fields using the worker
        return this.projectItemFields(elements, projectFields);
      })
    );
  }

  /**
   * Retrieves a specific estimate item by its ID from the items.json file
   * This method retrieves a specific item from the estimate's items.json file
   * @param recordId The ID of the item to retrieve
   * @returns Observable of the found item or null if not found
   */
  getEstimateItemById(recordId: string): Promise<ConnectFileItem | null> {
    return this.opfsService.getEstimateItemById(this.estimateId, recordId);
  }

  /**
   * Retrieves a specific estimate element by its ID and parent ID
   * @param elementId The ID of the element to retrieve
   * @param parentId The ID of the parent item containing this element
   * @return Promise resolving to the found element or null if not found
   */
  getEstimateElementById(elementId: string, parentId: string): Promise<ConnectFileItem | null> {
    return this.opfsService.getEstimateElement(this.estimateId, elementId, parentId);
  }

  /**
   * Update an estimate item (parent item) in OPFS
   * @param estimateId The ID of the estimate
   * @param updatedItem The updated item data
   * @returns Observable of boolean indicating whether the update was successful
   */
  async updateEstimateItem(itemId: string, propertyName: string, propertyValue: any): Promise<boolean> {
    // 1. Load all items
    const items = await firstValueFrom(this.loadEstimateItems());
    // 2. Find and update the item
    const index = items.findIndex((item) => item.id === itemId);
    if (index === -1) {
      throw new Error('Item not found');
    }
    items[index][propertyName] = propertyValue;
    // 3. Save the updated array back to OPFS
    return await firstValueFrom(this.saveEstimateItems(this.estimateId, items));
  }

  /**
   * Replaces one or more items in the items.json file with updated versions
   *
   * @param updatedItems A single item or an array of items to replace
   * @returns Promise resolving to true if replacement was successful
   */
  replaceEstimateItems(updatedItems: ConnectFileItem | ConnectFileItem[]): Promise<boolean> {
    return this.opfsService.replaceEstimateItems(this.estimateId, updatedItems);
  }

  /**
   * Update an estimate element (child item) in OPFS
   * @param elementId The ID of the element to update
   * @param parentId The ID of the parent item this element belongs to
   * @param propertyName The property name to update
   * @param propertyValue The new property value
   * @returns Promise<boolean> indicating whether the update was successful
   */
  async updateEstimateElement(
    elementId: string,
    parentId: string,
    propertyName: string,
    propertyValue: any
  ): Promise<boolean> {
    try {
      // Load elements for this specific parent using our own method
      const elements = await firstValueFrom(this.loadEstimateElementsByParentId(parentId));

      // Find the element in the parent's file
      const elementIndex = elements.findIndex((element) => element.id === elementId);

      if (elementIndex === -1) {
        throw new Error(`Element with ID ${elementId} not found in parent ${parentId}`);
      }

      // Update the element
      elements[elementIndex][propertyName] = propertyValue;

      // Save the updated elements back to the parent's file
      return await this.opfsService.saveEstimateElementsForParent(this.estimateId, parentId, elements);
    } catch (error) {
      console.error(`Error updating element ${elementId} in parent ${parentId}:`, error);
      return false;
    }
  }

  /**
   * Deletes one or more parent items from the estimate's items.json file
   * @param itemIds A single item ID or an array of item IDs to delete
   * @returns Promise<boolean> indicating whether the deletion was successful
   */
  async deleteEstimateItems(itemIds: string | string[]) {
    // Call the OPFS service to delete the items
    return await this.opfsService.deleteEstimateItems(this.estimateId, itemIds);
  }

  /**
   * Deletes specific elements from their parent's element files, grouped by parent ID
   * Loads each parent's elements, filters out the specified IDs, and saves back
   * @param elementsByParentId Map of parentId to array of element IDs to delete
   * @returns Promise<boolean> indicating whether all deletions were successful
   */
  async deleteEstimateElements(elementsByParentId: Map<string, string[]>): Promise<boolean> {
    for (const [parentId, elementIds] of elementsByParentId) {
      // Load elements for this specific parent
      const elements = await firstValueFrom(this.loadEstimateElementsByParentId(parentId));

      const elementIdSet = new Set(elementIds);

      // Remove the matching elements from the array
      const updatedElements = elements.filter((element) => !elementIdSet.has(element.id!));

      // If no elements were removed, log a warning but continue
      if (updatedElements.length === elements.length) {
        console.warn(`No elements found to delete in parent ${parentId}`);
        continue;
      }

      // Save the updated elements back to the parent's file
      const saved = await this.opfsService.saveEstimateElementsForParent(this.estimateId, parentId, updatedElements);

      if (!saved) {
        return false;
      }
    }

    return true;
  }

  /**
   * Deletes entire element files for one or more parent items
   * Used when deleting parent items to clean up their associated element data
   *
   * @param parentIds A single parent ID or an array of parent IDs whose element files should be removed
   * @returns Promise<boolean> indicating whether the deletion was successful
   */
  async deleteElementsByParentIds(parentIds: string | string[]): Promise<boolean> {
    // Call the OPFSService to delete the elements files
    return await this.opfsService.deleteElementsFilesForParents(this.estimateId, parentIds);
  }

  /**
   * Saves elements under a specific parent ID — used e.g. when creating a new merged takeoff item's children,
   * where the parent ID (the merged item's GUID) did not previously exist in OPFS.
   * @param parentId The ID of the parent these elements belong to
   * @param elements The elements to save
   * @returns Promise<boolean> indicating whether the save succeeded
   */
  saveElementsForParent(parentId: string, elements: ConnectFileItem[]): Promise<boolean> {
    return this.opfsService.saveEstimateElementsForParent(this.estimateId, parentId, elements);
  }

  /**
   * Deletes takeoff entries from OPFS in three sequential steps:
   * 1. Deletes parent items from items.json and removes their element files in parallel
   * 2. Deletes specific elements from their parent's element files, grouped by parentId
   * 3. Replaces updated parent items in items.json (reaggregated after element removal)
   *
   * @param itemsToDelete Array of item IDs to delete (removes both item and its elements file)
   * @param elementsToDelete Array of { id, parentId } pairs for element-level deletions
   * @param updatedParents Array of reaggregated parent items to replace in items.json after element deletion
   * @returns Promise<boolean> indicating whether all OPFS operations were successful
   * @remarks This method only handles OPFS persistence. API calls and SignalR coordination are handled by the effects layer.
   */
  async deleteTakeoffEntriesFromOPFS(
    itemsToDelete: string[],
    elementsToDelete: { id: string; parentId: string }[],
    updatedParents: ConnectFileItem[]
  ): Promise<boolean> {
    try {
      // 1. Delete items and their element files
      if (itemsToDelete.length > 0) {
        const [itemsDeleted, elementsFilesDeleted] = await Promise.all([
          this.deleteEstimateItems(itemsToDelete),
          this.deleteElementsByParentIds(itemsToDelete),
        ]);

        if (!itemsDeleted || !elementsFilesDeleted) {
          console.error('Failed to delete items from OPFS', { itemsDeleted, elementsFilesDeleted });
          return false;
        }
      }

      // 2. Delete specific elements grouped by parentId
      if (elementsToDelete.length > 0) {
        const elementsByParentId = new Map<string, string[]>();
        for (const { parentId, id } of elementsToDelete) {
          const ids = elementsByParentId.get(parentId) ?? [];
          ids.push(id);
          elementsByParentId.set(parentId, ids);
        }

        const elementsDeleted = await this.deleteEstimateElements(elementsByParentId);
        if (!elementsDeleted) {
          console.error('Failed to delete elements from OPFS');
          return false;
        }
      }

      // 3. Replace updated parent items
      if (updatedParents.length > 0) {
        const parentsReplaced = await this.replaceEstimateItems(updatedParents);
        if (!parentsReplaced) {
          console.error('Failed to replace updated parents in OPFS');
          return false;
        }
      }

      return true;
    } catch (error) {
      console.error('Error performing takeoff deletion in OPFS:', error);
      return false;
    }
  }

  /**
   * add takeoff items or elements in OPFS based on the data provided
   * @param takeoffData Array of ConnectFileItem objects to create (can include both items and elements)
   * @returns Observable<boolean> indicating whether all creation operations were successful
   */
  addTakeoffEntries(takeoffData: ConnectFileItem[]): Observable<boolean> {
    if (!takeoffData?.length) {
      return of(false);
    }
    // Process each item
    const createOperations = takeoffData.map((item) => {
      return this.opfsService.addTakeoffEntry(this.estimateId, item);
    });

    // Execute all operations and return true only if all succeed
    return forkJoin(createOperations).pipe(
      map((results) => results.every((result) => result === true)),
      catchError((error) => {
        console.error('Error creating takeoff entries:', error);
        return of(false);
      })
    );
  }

  /**
   * Downloads models and processes them entirely in the worker thread.
   * Main thread only passes lightweight credentials (~1.2KB) — worker handles ALL I/O:
   * fetches supporting data from APIs, downloads/caches model files, checks if reprocessing
   * is needed, processes in-memory, and saves results to OPFS.
   *
   * @param jobModelsList Array of models with download URLs and processing config
   * @returns Observable<boolean> indicating success or failure
   */
  downloadAndProcessInWorker(jobModelsList: Model3D[]): Observable<boolean> {
    const isMetricJob = this.estimatesApi.selectedEstimate().measurementSystem === MeasurementSystem.MetricScale;
    const estimateIndustry = this.estimatesApi.selectedEstimateIndustry();
    const customPropertyDefinitions = this.customPropertiesFacade.customProperties();
    const hasCustomProperties = jobModelsList?.length > 0 && customPropertyDefinitions.length > 0;
    const mergeProperties = this.mergePropertiesFacade.mergedProperties();

    return forkJoin({
      accessToken: from(firstValueFrom(this.authenticateApi.accessToken$)),
      customPropertiesData: hasCustomProperties
        ? this.customPropertiesService
            .getAllCustomPropertyValuesByEstimate()
            .pipe(catchError(() => of([] as ElementCustomPropertyValues[])))
        : of([] as ElementCustomPropertyValues[]),
    }).pipe(
      switchMap(({ accessToken, customPropertiesData }) => {
        const request: DownloadAndProcessConnectFileDataRequest = {
          modelsList: jobModelsList,
          estimateId: this.estimateId,
          estimateIndustry,
          isMetricJob,
          customPropertyDefinitions,
          customPropertiesData,
          baseUrl: this.quantityTakeoffBaseUri,
          accessToken,
          mergeProperties,
        };

        return this.sendToDataProcessor<ProcessConnectFileDataResponse>(
          DataProcessorMessageType.DownloadAndProcessConnectFileData,
          request
        ).pipe(
          map((response) => !!response?.success),
          catchError((error) => {
            console.error('Error during worker download-and-process:', error);
            return of(false);
          })
        );
      }),
      catchError((error) => {
        console.error('Failed to get access token for worker:', error);
        return of(false);
      })
    );
  }

  /**
   * Project specific fields from a set of ConnectFileItems
   * @param items The ConnectFileItem array to project fields from
   * @param projectFields Array of field names to include in the result (defaults to standard fields)
   * @returns Observable of the projected ConnectFileItems
   */
  private projectItemFields(
    items: ConnectFileItem[],
    projectFields: (keyof ConnectFileItem)[]
  ): Observable<ConnectFileItem[]> {
    // If no items to project, return early
    if (!items || items.length === 0) {
      return of([]);
    }

    // Ensure worker is available
    if (!this.dataProcessorWorker) {
      return of([]).pipe(
        catchError(() => {
          throw new Error('Data processor worker not initialized for field projection');
        })
      );
    }

    // Use the worker to perform the projection
    return this.sendToDataProcessor<ProjectFieldsResponse, ProjectFieldsRequest>(
      DataProcessorMessageType.ProjectFields,
      {
        items,
        projectFields,
      }
    ).pipe(
      map((response) => response.items),
      catchError((error) => {
        console.error('Error projecting item fields:', error);
        return of([]);
      })
    );
  }

  /**
   * Recomputes item properties from a list of `ConnectFileItem` elements using the worker thread
   * @param elements Array of `ConnectFileItem` elements to compute item properties from
   * @returns Observable of the recomputed property values that can be applied to the parent
   */
  public recomputeItemProperties(elements: ConnectFileItem[]): Observable<RecomputedPropertyValues> {
    // If no elements to aggregate, return default values
    if (!elements || !elements.length) {
      return of({
        propertyValues: {},
      });
    }

    // Ensure worker is available
    if (!this.dataProcessorWorker) {
      return of({
        propertyValues: {},
      }).pipe(
        catchError(() => {
          throw new Error('Data processor worker not initialized for item property recomputation');
        })
      );
    }

    // Use the worker to perform property recomputation with the specialized method
    return this.sendToDataProcessor<RecomputeItemPropertiesResponse, RecomputeItemPropertiesRequest>(
      DataProcessorMessageType.RecomputeItemProperties,
      {
        elements: elements,
      }
    ).pipe(
      map((response) => response.recomputedValues),
      catchError((error) => {
        console.error('Error recomputing item properties:', error);
        return of({
          propertyValues: {},
        });
      })
    );
  }

  /**
   * Assembles a merged takeoff item's header row and re-parented child elements in the worker thread.
   * Keeps the ConnectFileProcessor assembly logic off the main thread — the effect only passes the
   * merged record, its claimed children, and the renamed-child IDs, and receives the assembled result.
   * @param record The persisted merged takeoff item (owns id, description, itemType, snapshot)
   * @param claimedChildren The claimed 3D elements to re-parent under the merged item
   * @param renamedChildIds Worker-prefixed child IDs to exclude from merge renumbering
   * @returns Observable of the assembled header and renumbered children
   */
  assembleMergedItem$(
    record: IMergedTakeoffItem,
    claimedChildren: ConnectFileItem[],
    renamedChildIds: Set<string>
  ): Observable<AssembleMergedItemResponse> {
    return this.sendToDataProcessor<AssembleMergedItemResponse, AssembleMergedItemRequest>(
      DataProcessorMessageType.AssembleMergedItem,
      {
        record,
        claimedChildren,
        renamedChildIds: [...renamedChildIds],
      }
    );
  }

  /**
   * Load a parent's child elements and map each to its model3DItemIdIndex.idx.
   * @param parentId The parent takeoff item id.
   * @returns Observable<number[]> of idx values.
   */
  getModel3DIndicesAssociatedWithTakeoffItem$(parentId: string): Observable<number[]> {
    return this.loadEstimateElementsByParentId(parentId).pipe(
      map((elements) => elements.map((el) => el.model3DItemIdIndex?.idx))
    );
  }

  /**
   * Resets cell data in OPFS after the changeset API call succeeds.
   * Computes the restored value, persists to OPFS, and propagates to the parent for elements.
   */
  async resetCellDataInOPFS(propertyCellDataToReset: PropertyResetRequest): Promise<void> {
    const fieldName = propertyCellDataToReset.fieldName;
    const takeoffEntry = { ...propertyCellDataToReset.takeoffData };
    const manuallyEditedValue = takeoffEntry[fieldName]?.value;
    const originalModelValue = takeoffEntry[fieldName]?.originalValue;

    takeoffEntry[fieldName] = await this.resetTakeoffPropertyValue(takeoffEntry, fieldName);

    const isElement = !!takeoffEntry.parentId;
    let resetSuccess: boolean;
    if (isElement) {
      resetSuccess = await this.updateEstimateElement(
        takeoffEntry.id,
        takeoffEntry.parentId,
        fieldName,
        takeoffEntry[fieldName]
      );
    } else {
      resetSuccess = await this.updateEstimateItem(takeoffEntry.id, fieldName, takeoffEntry[fieldName]);
    }

    if (!resetSuccess) {
      console.error(`Failed to reset the data for ${isElement ? 'element' : 'item'} field: ${fieldName}`);
      return;
    }

    if (isElement) {
      await this.updateItemAfterElementReset(takeoffEntry.parentId, fieldName, originalModelValue, manuallyEditedValue);
    }
  }

  private async resetTakeoffPropertyValue(takeoffEntry: ConnectFileItem, fieldName: string): Promise<PropertyDetail> {
    const propertyDetail: PropertyDetail = { ...takeoffEntry[fieldName] };
    const quantitative = isQuantitativeProperty(propertyDetail.propertyType, fieldName);

    if (quantitative) {
      propertyDetail.value = propertyDetail.originalValue;
    } else if (!takeoffEntry.parentId) {
      const newParentValue = await this.resolveDescriptiveParentPropertyValueFromChildren(takeoffEntry, fieldName);
      if (newParentValue !== undefined) {
        propertyDetail.value = newParentValue;
      }
    } else {
      propertyDetail.value = propertyDetail.originalValue;
    }
    propertyDetail.originalValue = null;
    propertyDetail.isManuallyEdited = false;
    return propertyDetail;
  }

  private async updateItemAfterElementReset(
    parentId: string,
    fieldName: string,
    originalModelValue: number | string,
    manuallyEditedValue: number | string
  ): Promise<void> {
    try {
      const parentItem = await this.getEstimateItemById(parentId);
      if (!parentItem) {
        console.warn(`Parent item ${parentId} not found during element reset.`);
        return;
      }
      await this.updateParentItemOnElementUpdate(parentItem, fieldName, originalModelValue, manuallyEditedValue);
      await this.updateEstimateItem(parentItem.id, fieldName, parentItem[fieldName]);
    } catch (err) {
      console.error(`Error updating parent item ${parentId} after element reset:`, err);
    }
  }

  private async updateParentItemOnElementUpdate(
    parentItem: ConnectFileItem,
    prop: string,
    newValue: number | string,
    prevValue: number | string
  ): Promise<void> {
    if (!parentItem[prop]) {
      console.warn(`Cannot update parent item: property "${prop}" does not exist on parent`);
      return;
    }
    const quantitative = isQuantitativeProperty(parentItem[prop]?.propertyType, prop);
    if (!parentItem[prop].isManuallyEdited) {
      if (quantitative) {
        parentItem[prop].value = Number(parentItem[prop].value) + (Number(newValue) - Number(prevValue));
      } else {
        await this.updateDescriptiveProperty(parentItem, prop);
      }
      return;
    }
    if (quantitative) {
      parentItem[prop].originalValue = Number(parentItem[prop].originalValue) + (Number(newValue) - Number(prevValue));
    }
  }

  private async updateDescriptiveProperty(parentItem: ConnectFileItem, prop: string): Promise<void> {
    const newParentValue = await this.resolveDescriptiveParentPropertyValueFromChildren(parentItem, prop);
    parentItem[prop].value = newParentValue ?? '';
  }

  private async resolveDescriptiveParentPropertyValueFromChildren(
    parentItem: ConnectFileItem,
    prop: string
  ): Promise<string | null | undefined> {
    const childElements = await firstValueFrom(this.loadEstimateElementsByParentId(parentItem.id));
    const childPropertyValues = childElements.map((child) => child[prop]?.value);
    const uniqueValues = new Set(childPropertyValues);
    if (uniqueValues.size > 1) {
      return 'Varies';
    }
    return childPropertyValues[0] ?? null;
  }

  /**
   * Applies a newly saved merge property to all existing estimate items and their elements. The
   * worker loads every item/element itself (its own OPFSService instance), computes the merge
   * property's values, and persists the results back to OPFS — only this small request and a
   * boolean response ever cross the postMessage boundary, regardless of estimate size.
   * @param mergeProperty The newly saved merge property definition
   * @returns Observable<boolean> indicating whether the update succeeded
   */
  applyMergePropertyToExistingItems(mergeProperty: MergePropertiesDetail): Observable<boolean> {
    return this.sendToDataProcessor<
      ApplyMergePropertyToExistingItemsResponse,
      ApplyMergePropertyToExistingItemsRequest
    >(DataProcessorMessageType.ApplyMergePropertyToExistingItems, {
      estimateId: this.estimateId,
      mergeProperty,
    }).pipe(
      map((response) => response.success),
      catchError((error) => {
        console.error('Error applying merge property to existing items:', error);
        return of(false);
      })
    );
  }

  /**
   * Checks whether the candidate merge source properties conflict on any element across every
   * item in the current estimate, before the merge property is saved. The worker loads every
   * item/element itself (its own OPFSService instance) and scans them, stopping as soon as one
   * conflicting item is found — only this small request and a boolean response ever cross the
   * postMessage boundary, regardless of estimate size. Errors are propagated (not swallowed) so
   * the caller/effect can surface a failure.
   * @param sources Candidate merge source properties being checked (not yet saved as a MergePropertiesDetail)
   * @returns Observable<boolean> indicating whether a conflict was found
   */
  checkMergePropertyConflicts(sources: MergedPropertySourceDetail[]): Observable<boolean> {
    return this.sendToDataProcessor<CheckMergePropertyConflictsResponse, CheckMergePropertyConflictsRequest>(
      DataProcessorMessageType.CheckMergePropertyConflicts,
      { estimateId: this.estimateId, sources }
    ).pipe(map((response) => response.hasConflict));
  }

  /**
   * Clean up when service is destroyed
   */
  ngOnDestroy(): void {
    // Terminate worker
    if (this.dataProcessorWorker) {
      this.dataProcessorWorker.terminate();
      this.dataProcessorWorker = null;
    }

    // Clear any pending requests
    this.pendingRequests.forEach((subject) => {
      subject.complete();
    });
    this.pendingRequests.clear();
  }
}
