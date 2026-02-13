import { Injectable, OnDestroy, Signal } from '@angular/core';
import { Observable, Subject, from, of, forkJoin, firstValueFrom } from 'rxjs';
import { map, catchError, takeUntil, switchMap, filter, distinctUntilChanged } from 'rxjs/operators';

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
  ProcessConnectFileDataRequest,
  ProcessConnectFileDataResponse,
  ProjectFieldsRequest,
  ProjectFieldsResponse,
  InitResponse,
  RecomputeItemPropertiesRequest,
  RecomputeItemPropertiesResponse,
  RecomputedPropertyValues,
} from '../models/data-processor';
import { ConnectFileItem } from '../models/connect-file-data.interface';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { OPFSService } from './opfs.service';
import { createDataProcessorWorker } from '../utils/data-processor-worker.util';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { QuantityTakeoffService } from './quantity-takeoff.service';
import { ChangeSetDetails } from '../models/change-set-details';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ConnectFilePsetDefinition } from '@hcworkspace/livecount/quantity-takeoff/model';
import { ProcessingMetadata } from '../models/processing-metadata.interface';
import { generateChecksum, generateModelChecksums, areChecksumsEqual } from '../utils/checksum.util';

/**
 * Quantity Takeoff OPFS Service
 * Provides an interface to interact with the OPFS for file operations
 * and the data processor worker for CPU-intensive processing
 */
@Injectable()
export class QuantityTakeoffOPFSService implements OnDestroy {
  private dataProcessorWorker: Worker | null = null;
  private pendingRequests = new Map<string, Subject<unknown>>();
  private destroy$ = new Subject<void>();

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
    private quantityTakeoffService: QuantityTakeoffService,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.featureFlagsApi.featureFlagData$
      .pipe(
        map((flags) => !!flags?.LC_3dQuantityTakeoff),
        filter(Boolean),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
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
      .pipe(takeUntil(this.destroy$))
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
   * @param connectFileData The connect file data to save
   * @returns Observable of the save operation result
   */
  saveConnectFile(connectFileId: string, connectFileData: ConnectFileItem[]): Observable<boolean> {
    return from(this.opfsService.saveConnectFileData(connectFileId, connectFileData));
  }

  /**
   * Check if a connect file exists in OPFS
   * @param connectFileId The ID of the connect file to check
   * @returns Observable<boolean> indicating whether the connect file exists
   */
  checkConnectFileExists(connectFileId: string): Observable<boolean> {
    return from(this.opfsService.connectFileExists(connectFileId));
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
   * Replaces an entire item in the items.json file with an updated version
   *
   * @param updatedItem The updated item to replace the existing one
   * @returns Promise resolving to true if replacement was successful
   */
  replaceEstimateItem(updatedItem: ConnectFileItem): Promise<boolean> {
    return this.opfsService.replaceEstimateItem(this.estimateId, updatedItem);
  }

  /**
   * Applies a parent item's property to all its child elements
   * This method should be called explicitly when a parent property changes that needs to be synchronized to children
   *
   * @param parentItemId The ID of the parent item whose property changed
   * @param propertyName The property name to update (e.g., 'itemType')
   * @param propertyValue The new property value
   * @returns Promise<boolean> indicating whether the update was successful
   */
  async updateEstimateElementOnItemTypeChange(
    parentItemId: string,
    propertyName: string,
    propertyValue: any
  ): Promise<boolean> {
    try {
      // With the new structure, we only need to load elements for this specific parent
      const childElements = await firstValueFrom(this.loadEstimateElementsByParentId(parentItemId));

      if (childElements.length === 0) {
        return true; // Nothing to do
      }

      // Filter for elements that need updating
      const elementsToUpdate = childElements.filter((element) => element[propertyName] !== propertyValue);

      // If we have elements to update, process them
      if (elementsToUpdate.length > 0) {
        // Update all matching elements
        elementsToUpdate.forEach((element) => {
          element[propertyName] = propertyValue;
        });

        // Save the updated elements directly to this parent's file
        return await this.opfsService.saveEstimateElementsForParent(this.estimateId, parentItemId, childElements);
      }

      return true; // No elements needed updating
    } catch (error) {
      console.error(`Error applying parent item type to child elements:`, error);
      return false;
    }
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
   * Delete a quantity takeoff item by ID
   * This method deletes the item from the estimate's items.json file
   * @param itemId The ID of the item to delete
   * @returns Observable of boolean indicating whether the deletion was successful
   */
  async deleteEstimateItem(itemId: string) {
    // Call the OPFS service to delete the item
    return await this.opfsService.deleteEstimateItem(this.estimateId, itemId);
  }

  /**
   * Delete a quantity takeoff element by ID
   * This method deletes the element from its parent's elements file
   * @param elementId The ID of the element to delete
   * @param parentId The ID of the parent item this element belongs to
   * @returns Promise<boolean> indicating whether the deletion was successful
   */
  async deleteEstimateElement(elementId: string, parentId: string): Promise<boolean> {
    // Load elements for this specific parent using our own method
    const elements = await firstValueFrom(this.loadEstimateElementsByParentId(parentId));

    // Remove the element from the array
    const updatedElements = elements.filter((element) => element.id !== elementId);

    // If no elements were removed, the element wasn't found
    if (updatedElements.length === elements.length) {
      console.warn(`Element with ID ${elementId} not found in parent ${parentId}`);
      return false;
    }

    // Save the updated elements back to the parent's file
    return await this.opfsService.saveEstimateElementsForParent(this.estimateId, parentId, updatedElements);
  }

  /**
   * Delete all elements associated with a parent item
   * This removes the entire elements file for the parent
   *
   * @param parentId The ID of the parent item whose elements should be deleted
   * @returns Promise<boolean> indicating whether the deletion was successful
   */
  async deleteElementsByParentId(parentId: string): Promise<boolean> {
    // Call the OPFSService to delete the elements file
    return await this.opfsService.deleteElementsFileForParent(this.estimateId, parentId);
  }

  /**
   * Performs OPFS operations for takeoff item/element deletion
   * @param id The ID of the item or element to delete
   * @param parentToUpdate Optional updated parent to replace in OPFS after element deletion
   * @returns Promise<boolean> indicating whether the OPFS operations were successful
   * @remarks This method only handles OPFS operations. API calls are handled by the effects layer.
   */
  async performTakeoffDeletion(id: string, parentToUpdate?: ConnectFileItem): Promise<boolean> {
    const parentId = parentToUpdate?.id;

    if (parentId) {
      // Element deletion: delete element and replace parent in OPFS
      const elementDeleted = await this.deleteEstimateElement(id, parentId);
      const parentReplaced = parentToUpdate ? await this.replaceEstimateItem(parentToUpdate) : true;

      if (!elementDeleted || !parentReplaced) {
        console.error(
          `Failed to delete element ${id} from OPFS (elementDeleted: ${elementDeleted}, parentReplaced: ${parentReplaced})`
        );
        return false;
      }

      return true;
    } else {
      // Item deletion: delete item and all its elements
      const itemDeleted = await this.deleteEstimateItem(id);
      const elementsDeleted = await this.deleteElementsByParentId(id);

      if (!itemDeleted || !elementsDeleted) {
        console.error(
          `Failed to delete item ${id} from OPFS (itemDeleted: ${itemDeleted}, elementsDeleted: ${elementsDeleted})`
        );
        return false;
      }

      return true;
    }
  }

  /**
   * Download connect models from provided model list and save them to OPFS
   * First deletes the estimate subdirectory to ensure clean data
   * @param jobModelsList Array of model objects containing connectFileId and fileDownloadUrl
   * @returns Observable of boolean indicating whether all downloads were successful
   */
  downloadConnectModels(jobModelsList: Model3D[]): Observable<boolean> {
    // Start the operation chain with directory cleanup
    return this.cleanupEstimateDirectory().pipe(
      // After cleanup, validate and process the models
      switchMap(() => this.processModelFileDownloads(jobModelsList))
    );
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
   * Cleans up the estimate directory before downloading models
   * @param estimateId The ID of the estimate whose directory should be deleted
   * @returns Observable indicating the cleanup operation result
   */
  private cleanupEstimateDirectory(): Observable<boolean> {
    return from(this.opfsService.eraseEstimateData(this.estimateId));
  }

  /**
   * Processes the download of model files
   * @param jobModelsList Array of models to download
   * @returns Observable indicating overall success
   */
  private processModelFileDownloads(jobModelsList: Model3D[]): Observable<boolean> {
    // Input validation - runs after directory deletion
    if (!jobModelsList?.length) {
      return of(true); // Success - nothing to download
    }

    // Process all models in parallel
    const downloadTasks = jobModelsList.map((model) => this.downloadSingleModel(model));

    return forkJoin(downloadTasks).pipe(
      map((results) => {
        const successCount = results.filter(Boolean).length;
        const allSucceeded = successCount === jobModelsList.length;

        if (!allSucceeded) {
          console.warn(`Download partially completed: ${successCount}/${jobModelsList.length} models successful`);
        }

        return allSucceeded;
      })
    );
  }

  /**
   * Downloads a single model if it doesn't already exist
   * @param model Model metadata containing connectFileId and fileDownloadUrl
   * @returns Observable indicating download success
   */
  private downloadSingleModel(model: Model3D): Observable<boolean> {
    const { connectFileId, fileDownloadUrl } = model;

    // Validate model metadata
    if (!connectFileId || !fileDownloadUrl) {
      console.error('Missing required model metadata', { connectFileId, fileDownloadUrl });
      return of(false);
    }

    // First check if the model already exists
    return from(this.opfsService.connectFileExists(connectFileId)).pipe(
      switchMap((exists) => {
        // Skip download if model already exists
        if (exists) {
          return of(true);
        }

        // Download only if file doesn't exist
        return from(this.downloadAndSaveConnectFile(connectFileId, fileDownloadUrl));
      })
    );
  }

  /**
   * Downloads and saves a connect file from a URL
   * @param connectFileId The ID of the connect file to save
   * @param dataUrl The URL to download the connect file data from
   * @returns Promise<boolean> indicating whether the operation was successful
   */
  private async downloadAndSaveConnectFile(connectFileId: string, dataUrl: string): Promise<boolean> {
    try {
      // Fetch the data from the URL
      const response = await fetch(dataUrl);

      // Handle HTTP errors
      if (!response.ok) {
        throw new Error(`HTTP error ${response.status} when downloading ${connectFileId}`);
      }

      // Parse the JSON data
      const modelData = await response.json();

      // Save the model data directly to OPFS
      return await this.opfsService.saveConnectFileData(connectFileId, modelData);
    } catch (error) {
      console.error(`Failed to download or save model ${connectFileId}:`, error);
      return false;
    }
  }

  /**
   * Process connect file data for an estimate
   * - Fetches required data from APIs
   * - Saves data to OPFS in organized structure
   * - Asks worker to process data directly from OPFS
   * - Worker saves processed results directly to OPFS
   *
   * @param jobModelsList Array of model objects containing connectFileId and groupingDefinition
   * @returns Observable<boolean> that emits true if successful, false otherwise
   */
  processConnectFilesData(jobModelsList: Model3D[]): Observable<boolean> {
    const hasModels = jobModelsList?.length > 0;
    const isMetricJob = this.estimatesApi.selectedEstimate().measurementSystem === MeasurementSystem.MetricScale;
    const connectFileIds = hasModels ? jobModelsList.map((model) => model.connectFileId) : [];

    return from(this.opfsService.loadProcessingMetadata(this.estimateId)).pipe(
      switchMap((existingMetadata) =>
        this.fetchFreshData(hasModels, connectFileIds).pipe(
          switchMap((freshData) =>
            this.checkIfReprocessingNeeded(existingMetadata, freshData, jobModelsList, connectFileIds).pipe(
              switchMap(({ needsReprocessing, currentChecksums }) => {
                if (!needsReprocessing) {
                  return of(true); // Fast path: skip processing
                }

                return this.cleanupAndProcess(freshData, connectFileIds, jobModelsList, isMetricJob, currentChecksums);
              })
            )
          )
        )
      ),
      catchError(() => of(false))
    );
  }

  /**
   * Fetch fresh data from server APIs
   * Applies error fallbacks to ensure graceful degradation
   */
  private fetchFreshData(
    hasModels: boolean,
    connectFileIds: string[]
  ): Observable<{
    psetDefinitions: ConnectFilePsetDefinition[];
    changeSetDetails: ChangeSetDetails[];
    manualTakeoffData: ConnectFileItem[];
  }> {
    return forkJoin({
      psetDefinitions: hasModels
        ? this.quantityTakeoffService.getPsetDefinitions(connectFileIds).pipe(catchError(() => of([])))
        : of([]),
      changeSetDetails: hasModels
        ? this.quantityTakeoffService.getChangeSetsForEstimate(this.estimateId).pipe(catchError(() => of([])))
        : of([]),
      manualTakeoffData: this.quantityTakeoffService
        .getManualTakeoffEntries(this.estimateId)
        .pipe(catchError(() => of([]))),
    });
  }

  /**
   * Check if reprocessing is needed by comparing checksums
   */
  private checkIfReprocessingNeeded(
    existingMetadata: ProcessingMetadata | null,
    freshData: {
      psetDefinitions: ConnectFilePsetDefinition[];
      changeSetDetails: ChangeSetDetails[];
      manualTakeoffData: ConnectFileItem[];
    },
    jobModelsList: Model3D[],
    connectFileIds: string[]
  ): Observable<{
    needsReprocessing: boolean;
    currentChecksums: {
      changeSetChecksum: string;
      manualTakeoffChecksum: string;
      modelChecksums: Record<string, string>;
    };
  }> {
    return from(this.calculateDataChecksums(freshData, jobModelsList, connectFileIds)).pipe(
      map((currentChecksums) => ({
        needsReprocessing: this.shouldReprocess(existingMetadata, currentChecksums),
        currentChecksums,
      }))
    );
  }

  /**
   * Cleanup, save data, process with worker, and save metadata
   */
  private cleanupAndProcess(
    freshData: {
      psetDefinitions: ConnectFilePsetDefinition[];
      changeSetDetails: ChangeSetDetails[];
      manualTakeoffData: ConnectFileItem[];
    },
    connectFileIds: string[],
    jobModelsList: Model3D[],
    isMetricJob: boolean,
    currentChecksums: {
      changeSetChecksum: string;
      manualTakeoffChecksum: string;
      modelChecksums: Record<string, string>;
    }
  ): Observable<boolean> {
    return from(this.opfsService.cleanupEstimateDirectory(this.estimateId)).pipe(
      switchMap((cleanupSuccess) => {
        if (!cleanupSuccess) {
          return of(false);
        }

        return this.saveDataToOPFS(freshData).pipe(
          switchMap((dataSaved) => {
            if (!dataSaved) {
              return of(false);
            }

            return this.processDataWithWorker(connectFileIds, jobModelsList, isMetricJob).pipe(
              switchMap((processingSucceeded) => {
                if (!processingSucceeded) {
                  return of(false);
                }

                return this.saveProcessingMetadata(currentChecksums);
              })
            );
          })
        );
      })
    );
  }

  /**
   * Save processing metadata after successful processing
   */
  private saveProcessingMetadata(currentChecksums: {
    changeSetChecksum: string;
    manualTakeoffChecksum: string;
    modelChecksums: Record<string, string>;
  }): Observable<boolean> {
    const newMetadata: ProcessingMetadata = {
      lastProcessedTimestamp: Date.now(),
      changeSetChecksum: currentChecksums.changeSetChecksum,
      manualTakeoffChecksum: currentChecksums.manualTakeoffChecksum,
      modelChecksums: currentChecksums.modelChecksums,
    };

    return from(this.opfsService.saveProcessingMetadata(this.estimateId, newMetadata)).pipe(
      map((metadataSaved) => {
        if (!metadataSaved) {
          console.warn(
            `⚠️ Failed to save processing metadata for estimate ${this.estimateId}. ` +
              `Processing succeeded but cache optimization will not work on next run.`
          );
        }
        return true; // Still return success since processing succeeded
      })
    );
  }

  /**
   * Calculate checksums for all data sources
   * Uses SHA-256 for cryptographically secure change detection
   */
  private async calculateDataChecksums(
    freshData: {
      psetDefinitions: ConnectFilePsetDefinition[];
      changeSetDetails: ChangeSetDetails[];
      manualTakeoffData: ConnectFileItem[];
    },
    jobModelsList: Model3D[],
    connectFileIds: string[]
  ): Promise<{
    changeSetChecksum: string;
    manualTakeoffChecksum: string;
    modelChecksums: Record<string, string>;
  }> {
    // Generate checksums in parallel for better performance
    const [changeSetChecksum, manualTakeoffChecksum] = await Promise.all([
      generateChecksum(freshData.changeSetDetails),
      generateChecksum(freshData.manualTakeoffData),
    ]);

    // Checksums for each model's configuration (grouping, selected types, etc.)
    const modelConfigMap: Record<string, unknown> = {};
    for (const model of jobModelsList) {
      // Include model configuration that affects processing
      modelConfigMap[model.connectFileId] = {
        connectFileId: model.connectFileId,
        groupingDefinition: model.groupingDefinition,
        selectedItemTypes: model.selectedItemTypes,
        // Add other model properties that affect processing
      };
    }
    const modelChecksums = await generateModelChecksums(modelConfigMap);

    return {
      changeSetChecksum,
      manualTakeoffChecksum,
      modelChecksums,
    };
  }

  /**
   * Determine if reprocessing is needed based on metadata comparison
   * Returns true if any data has changed or metadata doesn't exist
   */
  private shouldReprocess(
    existingMetadata: ProcessingMetadata | null,
    currentChecksums: {
      changeSetChecksum: string;
      manualTakeoffChecksum: string;
      modelChecksums: Record<string, string>;
    }
  ): boolean {
    // First-time processing: no metadata exists
    if (!existingMetadata) {
      return true;
    }

    // Compare all checksums at once - return true if ANY differ
    return (
      existingMetadata.changeSetChecksum !== currentChecksums.changeSetChecksum ||
      existingMetadata.manualTakeoffChecksum !== currentChecksums.manualTakeoffChecksum ||
      !areChecksumsEqual(existingMetadata.modelChecksums, currentChecksums.modelChecksums)
    );
  }

  /**
   * Save fetched data to OPFS for worker access
   * @param data Object containing psetDefinitions, changeSetDetails, and manualTakeoffData
   * @returns Observable<boolean> indicating success or failure
   */
  private saveDataToOPFS(data: {
    psetDefinitions: ConnectFilePsetDefinition[];
    changeSetDetails: ChangeSetDetails[];
    manualTakeoffData: ConnectFileItem[];
  }): Observable<boolean> {
    return from(
      (async () => {
        try {
          // Save all data in parallel for better performance
          await Promise.all([
            this.opfsService.saveManualTakeoffData(this.estimateId, data.manualTakeoffData),
            this.opfsService.savePSetDefinitions(data.psetDefinitions),
            this.opfsService.saveChangesets(this.estimateId, data.changeSetDetails),
          ]);
          return true;
        } catch (error) {
          return false;
        }
      })()
    );
  }

  /**
   * Process data with the worker using data stored in OPFS
   * @param connectFileIds Array of connect file IDs to process
   * @param jobModelsList Array of models with metadata
   * @param isMetricJob Whether the job uses metric units
   * @returns Observable<boolean> indicating success or failure
   */
  private processDataWithWorker(
    connectFileIds: string[],
    jobModelsList: Model3D[],
    isMetricJob: boolean
  ): Observable<boolean> {
    // Create request with minimal required information
    const request: ProcessConnectFileDataRequest = {
      connectFileIds,
      modelsList: jobModelsList,
      estimateId: this.estimateId,
      isMetricJob,
    };

    // Send to worker for processing
    return this.sendToDataProcessor<ProcessConnectFileDataResponse>(
      DataProcessorMessageType.ProcessConnectFileData,
      request
    ).pipe(
      map((response) => {
        const success = !!response?.success;
        return success;
      }),
      catchError((error) => {
        console.error('Error during worker processing:', error);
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
   * Clean up when service is destroyed
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();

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