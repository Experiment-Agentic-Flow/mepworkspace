import { Injectable, OnDestroy, Signal } from '@angular/core';
import { Observable, Subject, from, of, forkJoin, firstValueFrom } from 'rxjs';
import { map, catchError, takeUntil, switchMap, take } from 'rxjs/operators';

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
    const isFeatureEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus('LC_3dQuantityTakeoff');
    if (isFeatureEnabled()) {
      this.initializeOPFS();
      this.initializeWorker();
    }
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
   * Load connect file data from OPFS
   * @param connectFileId The ID of the connect file to load
   */
  loadConnectFile(connectFileId: string): Observable<ConnectFileItem[]> {
    return from(this.opfsService.loadConnectFileData(connectFileId));
  }

  /**
   * Load multiple connect files from OPFS
   * @param connectFileIds Array of connect file IDs to load
   */
  loadConnectFiles(connectFileIds: string[]): Observable<Record<string, ConnectFileItem[]>> {
    // Create a map of promises to load each connect file
    const loadPromises = connectFileIds.map(async (connectFileId) => {
      try {
        const data = await this.opfsService.loadConnectFileData(connectFileId);
        return [connectFileId, data] as [string, ConnectFileItem[]];
      } catch (error) {
        console.error(`Error loading connect file ${connectFileId}:`, error);
        return [connectFileId, []] as [string, ConnectFileItem[]];
      }
    });

    return from(Promise.all(loadPromises)).pipe(
      map((results) => {
        // Convert array of entries to an object manually
        const resultObject: Record<string, ConnectFileItem[]> = {};
        results.forEach(([connectFileId, data]) => {
          resultObject[connectFileId] = data;
        });
        return resultObject;
      })
    );
  }

  /**
   * Check if a connect file exists in OPFS
   * @param connectFileId The ID of the connect file to check
   * @returns Observable<boolean> indicating whether the connect file exists
   */
  checkConnectFileExists(connectFileId: string): Observable<boolean> {
    return from(this.opfsService.connectFileExists(connectFileId));
  }

  /**
   * Get a list of available Connect File IDs
   */
  listConnectFileIds(): Observable<string[]> {
    return from(this.opfsService.listConnectFiles());
  }

  /**
   * Delete a connect file from OPFS
   * @param connectFileId The ID of the connect file to delete
   */
  deleteConnectFile(connectFileId: string): Observable<boolean> {
    return from(this.opfsService.deleteConnectFile(connectFileId));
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
   * Save estimate elements (child items) to OPFS
   * @param estimateId The ID of the estimate
   * @param elements The child items to save
   * @returns Observable of boolean indicating whether the save operation was successful
   */
  saveEstimateElements(estimateId: string, elements: ConnectFileItem[]): Observable<boolean> {
    return from(this.opfsService.saveEstimateElements(estimateId, elements));
  }

  /**
   * Load estimate items (parent items) from OPFS
   * @param estimateId The ID of the estimate
   * @param projectFields Optional array of field names to include in the result (projection)
   * @returns Observable of the loaded parent items
   */
  loadEstimateItems(
    projectFields?: (keyof ConnectFileItem)[]
  ): Observable<ConnectFileItem[]> {
    return from(this.opfsService.loadEstimateItems(this.estimateId)).pipe(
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
   * Load estimate elements (child items) from OPFS
   * @param parentId Optional parent ID to filter child items. If not provided, returns all elements.
   * @param projectFields Optional array of field names to include in the result (projection)
   * @returns Observable of the loaded child items
   */
  loadEstimateElementsByParentId(
    parentId?: string,
    projectFields?: (keyof ConnectFileItem)[]
  ): Observable<ConnectFileItem[]> {
    return from(this.opfsService.loadEstimateElements(this.estimateId)).pipe(
      map((elements) => {
        // If parentId is provided, filter by it; otherwise, return all elements
        return parentId ? elements.filter((element) => element.parentId === parentId) : elements;
      }),
      switchMap((filteredElements) => {
        // If no projection needed or no elements to process, return as-is
        if (!projectFields?.length || !filteredElements.length) {
          return of(filteredElements);
        }
        // Project fields using the worker
        return this.projectItemFields(filteredElements, projectFields);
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
   * Retrieves a specific estimate element by its ID from the elements.json file
   * This method retrieves a specific element from the estimate's elements.json file
   * @param recordId The ID of the item to retrieve
   * @return Observable of the found item or null if not found
   */
  getEstimateElementById(recordId: string): Promise<ConnectFileItem | null> {
    return this.opfsService.getEstimateElementById(this.estimateId, recordId);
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
      // Get all elements in one call
      const elements = await firstValueFrom(this.loadEstimateElementsByParentId());

      // Filter for child elements with the specified parentId
      const childElements = elements.filter((element) => element.parentId === parentItemId);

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

        // Save all elements in a single write operation
        return await firstValueFrom(this.saveEstimateElements(this.estimateId, elements));
      }

      return true; // No elements needed updating
    } catch (error) {
      console.error(`Error applying parent item type to child elements:`, error);
      return false;
    }
  }

  /**
   * Update an estimate element (child item) in OPFS
   * @param estimateId The ID of the estimate
   * @param updatedItem The updated element data
   * @param parentId The parent ID to which this element belongs
   * @returns Observable of boolean indicating whether the update was successful
   */
  async updateEstimateElement(elementId: string, propertyName: string, propertyValue: any): Promise<boolean> {
    // 1. Load all elements
    const elements = await firstValueFrom(this.loadEstimateElementsByParentId());
    // 2. Find and update the element
    const index = elements.findIndex((item) => item.id === elementId);
    if (index === -1) {
      throw new Error('Element not found');
    }
    elements[index][propertyName] = propertyValue;
    // 3. Save the updated array back to OPFS
    return await firstValueFrom(this.saveEstimateElements(this.estimateId, elements));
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
   * This method deletes the element from the estimate's elements.json file
   * @param elementId The ID of the element to delete
   * @returns Observable of boolean indicating whether the deletion was successful
   */
  async deleteEstimateElement(elementId: string, byParentId: boolean = false): Promise<boolean> {
    // Call the OPFS service to delete the element
    return await this.opfsService.deleteEstimateElement(this.estimateId, elementId, byParentId);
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

  handleCreateTakeoffItem(manualTakeoffData: ConnectFileItem[]): Observable<boolean> {
    const estimateId = this.estimatesApi.selectedEstimateId();
    // Create the takeoff item in OPFS
    return this.createTakeoffItem(estimateId, manualTakeoffData[0]).pipe(
      switchMap((success) => {
        if (!success) {
          throw new Error('Failed to create takeoff item');
        }
        // If successful, also create the takeoff element
        return this.createTakeoffElement(estimateId, manualTakeoffData[1]);
      }),
      catchError((error) => {
        console.error('Error creating takeoff item:', error);
        return of(false);
      })
    );
  }

  /**
   * Create a new takeoff item in OPFS
   * @param takeoffItem The takeoff item to create
   * @returns observable of boolean indicating whether the creation was successful
   */
  private createTakeoffItem(estimateId: string, takeoffItem: ConnectFileItem): Observable<boolean> {
    return from(this.opfsService.createTakeoffItem(estimateId, takeoffItem));
  }

  /**
   * Create a new takeoff element in OPFS
   * @param takeoffElement The takeoff element to create
   * @returns observable of boolean indicating whether the creation was successful
   */
  private createTakeoffElement(estimateId: string, takeoffElement: ConnectFileItem): Observable<boolean> {
    return from(this.opfsService.createTakeoffElement(estimateId, takeoffElement));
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
      console.warn('No models provided for download');
      return of(false);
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

        // Download and save the model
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
      await this.opfsService.saveConnectFileData(connectFileId, modelData);
      return true;
    } catch (error) {
      console.error(`Failed to download or save model ${connectFileId}:`, error);
      return false;
    }
  }

  /**
   * Process connect file data for an estimate
   * - Loads connect files for each model metadata
   * - Offloads data processing to the worker
   * - Saves the processed data
   *
   * @param jobModelsList Array of model objects containing connectFileId and groupingDefinition
   * @returns Observable<boolean> that emits true if successful, false otherwise
   */
  processConnectFilesData(jobModelsList: Model3D[]): Observable<boolean> {
    // Validate input
    if (!jobModelsList?.length) {
      console.warn('No job models provided for processing');
      return of(true);
    }

    const connectFileIds = jobModelsList.map((model) => model.connectFileId);
    const isMetricJob = this.estimatesApi.selectedEstimate().measurementSystem === MeasurementSystem.MetricScale;

    // Call both services in parallel
    return forkJoin({
      psetDefinitionsForConnectFileIds: this.quantityTakeoffService.getPsetDefinitions(connectFileIds),
      ChangeSetDetails: this.quantityTakeoffService.getChangeSetsForEstimate(this.estimateId).pipe(
        catchError((error) => {
          console.error('Error loading change sets:', error);
          return of([] as ChangeSetDetails[]); // Return empty array on error
        })
      ),
      manualTakeoffData: this.quantityTakeoffService.getManualTakeoffData(this.estimateId).pipe(
        catchError((error) => {
          console.error('Error loading manual takeoff data:', error);
          return of([] as ConnectFileItem[]); // Return empty array on error
        })
      ),
    }).pipe(
      switchMap(({ psetDefinitionsForConnectFileIds, ChangeSetDetails, manualTakeoffData }) =>
        this.loadConnectFilesForProcessing(connectFileIds).pipe(
          switchMap((connectFilesData) =>
            this.processDataInWorker({
              connectFilesData,
              modelsList: jobModelsList,
              isMetricJob,
              psetDefinitionsForConnectFileIds,
              changeSetDetails: ChangeSetDetails, // pass change set details for processing
              manualTakeoffData, // pass manual takeoff data for processing
            })
          ),
          switchMap((processedData) => this.saveProcessedData(processedData))
        )
      )
    );
  }

  /**
   * Load connect files required for processing
   * @param connectFileIds Array of connect file IDs to load
   * @returns Observable of loaded connect files data
   */
  private loadConnectFilesForProcessing(connectFileIds: string[]): Observable<Record<string, ConnectFileItem[]>> {
    return this.loadConnectFiles(connectFileIds);
  }

  /**
   * Process connect files data in the worker
   * @param connectFilesData Map of connect file data by ID
   * @param modelsList List of models with metadata
   * @returns Observable of processed parent and child items
   */
  private processDataInWorker(request: ProcessConnectFileDataRequest): Observable<ProcessConnectFileDataResponse> {
    return this.sendToDataProcessor<ProcessConnectFileDataResponse, ProcessConnectFileDataRequest>(
      DataProcessorMessageType.ProcessConnectFileData,
      request
    ).pipe(
      catchError((error) => {
        console.error('Error processing data in worker:', error);
        return of({ parentItems: [], childItems: [] });
      })
    );
  }

  /**
   * Save processed connect file data to OPFS
   * @param estimateId ID of the estimate
   * @param processedData The processed parent and child items
   * @returns Observable indicating success or failure
   */
  private saveProcessedData(processedData: ProcessConnectFileDataResponse): Observable<boolean> {
    const { parentItems, childItems } = processedData;
    // Save data using the OPFS manager
    return forkJoin({
      itemsSaved: this.saveEstimateItems(this.estimateId, parentItems),
      elementsSaved: this.saveEstimateElements(this.estimateId, childItems),
    }).pipe(
      map(({ itemsSaved, elementsSaved }) => {
        const success = itemsSaved && elementsSaved;

        if (!success) {
          console.error(`Failed to save processed items or elements for estimate ${this.estimateId}`);
        }

        return success;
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
        propertyValues: {}
      });
    }
    
    // Ensure worker is available
    if (!this.dataProcessorWorker) {
      return of({
        propertyValues: {}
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
        elements: elements
      }
    ).pipe(
      map((response) => response.recomputedValues),
      catchError((error) => {
        console.error('Error recomputing item properties:', error);
        return of({
          propertyValues: {}
        });
      })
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
