import { Injectable, OnDestroy } from '@angular/core';
import { Observable, Subject, from, of, forkJoin } from 'rxjs';
import { map, catchError, takeUntil, switchMap, tap } from 'rxjs/operators';

/**
 * Simple UUID generator that works in both browser and test environments
 * - Replaces the need for problematic imports that Jest may not resolve
 * - Generates a version 4 UUID as per RFC 4122
 */
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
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
  DEFAULT_CONNECT_FILE_ITEM_FIELDS,
} from '../workers/data-processor.messages';
import { ConnectFileItem } from '../models/connect-file-data.interface';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { OPFSService } from './opfs.service';
import { createDataProcessorWorker } from '../utils/data-processor-worker.util';

/**
 * Quantity Takeoff OPFS Service
 * Provides an interface to interact with the OPFS for file operations
 * and the data processor worker for CPU-intensive processing
 */
@Injectable({
  providedIn: 'root',
})
export class QuantityTakeoffOPFSService implements OnDestroy {
  private dataProcessorWorker: Worker | null = null;
  private pendingRequests = new Map<string, Subject<unknown>>();
  private destroy$ = new Subject<void>();

  constructor(
    private estimatesApi: EstimatesApi,
    private opfsService: OPFSService
  ) {
    this.initializeOPFS();
    this.initializeWorker();
  }

  /**
   * Initialize OPFS directly in the service
   */
  private async initializeOPFS(): Promise<void> {
    try {
      await this.opfsService.initialize();
    } catch (error) {
      console.error('Failed to initialize OPFS in service:', error);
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

  deleteEstimateSubDirectory(estimateId: string): Observable<boolean> {
    return from(this.opfsService.eraseEstimateData(estimateId));
  }

  /**
   * Save estimate items (parent items) to OPFS
   * @param estimateId The ID of the estimate
   * @param items The parent items to save
   * @returns Observable of boolean indicating whether the save operation was successful
   */
  saveEstimateItems(estimateId: string, items: ConnectFileItem[]): Observable<boolean> {
    return from(this.opfsService.saveEstimateItems(estimateId, items)).pipe(
      catchError((error) => {
        console.error(`Error saving estimate items for estimate ${estimateId}:`, error);
        return of(false);
      })
    );
  }

  /**
   * Save estimate elements (child items) to OPFS
   * @param estimateId The ID of the estimate
   * @param elements The child items to save
   * @returns Observable of boolean indicating whether the save operation was successful
   */
  saveEstimateElements(estimateId: string, elements: ConnectFileItem[]): Observable<boolean> {
    return from(this.opfsService.saveEstimateElements(estimateId, elements)).pipe(
      catchError((error) => {
        console.error(`Error saving estimate elements for estimate ${estimateId}:`, error);
        return of(false);
      })
    );
  }

  /**
   * Load estimate items (parent items) from OPFS
   * @param estimateId The ID of the estimate
   * @returns Observable of the loaded parent items
   */
  loadEstimateItems(estimateId: string): Observable<ConnectFileItem[]> {
    return from(this.opfsService.loadEstimateItems(estimateId)).pipe(
      catchError((error) => {
        console.error(`Error loading estimate items for estimate ${estimateId}:`, error);
        return of([]);
      })
    );
  }

  /**
   * Load estimate elements (child items) from OPFS
   * @param estimateId The ID of the estimate
   * @param parentId Parent ID to filter child items
   * @param projectFields Optional array of field names to include in the result (projection)
   * @returns Observable of the loaded child items
   */
  loadEstimateElements(
    estimateId: string,
    parentId: string,
    projectFields: (keyof ConnectFileItem)[] = DEFAULT_CONNECT_FILE_ITEM_FIELDS
  ): Observable<ConnectFileItem[]> {
    return from(this.opfsService.loadEstimateElements(estimateId)).pipe(
      map((elements) => {
        return elements.filter((element) => element.parentId === parentId); // Filter by parentId
      }),
      switchMap((filteredElements) => {
        // If no projection needed or no elements to process, return as-is
        if (!projectFields || projectFields.length === 0 || filteredElements.length === 0) {
          return of(filteredElements);
        }
        // Project fields using the worker
        return this.projectItemFields(filteredElements, projectFields);
      }),
      catchError((error) => {
        console.error(`Error loading estimate elements for estimate ${estimateId}:`, error);
        return of([]);
      })
    );
  }

  /**
   * Download connect models from provided model list and save them to OPFS
   * First deletes the estimate subdirectory to ensure clean data
   * @param jobModelsList Array of model objects containing connectFileId and fileDownloadUrl
   * @returns Observable of boolean indicating whether all downloads were successful
   */
  downloadConnectModels(jobModelsList: Model3D[]): Observable<boolean> {
    // Get the current estimate ID
    const estimateId = this.estimatesApi.selectedEstimateId();

    // Start the operation chain with directory cleanup
    return this.cleanupEstimateDirectory(estimateId).pipe(
      // After cleanup, validate and process the models
      switchMap(() => this.processModelFileDownloads(jobModelsList)),
      // Global error handler
      catchError((error) => {
        console.error('Download operation failed with error:', error);
        return of(false);
      })
    );
  }

  /**
   * Cleans up the estimate directory before downloading models
   * @param estimateId The ID of the estimate whose directory should be deleted
   * @returns Observable indicating the cleanup operation result
   */
  private cleanupEstimateDirectory(estimateId: string): Observable<boolean> {
    return from(this.opfsService.eraseEstimateData(estimateId)).pipe(
      tap((result) => {
        if (!result) {
          console.warn(`Failed to clean up estimate directory ${estimateId}, continuing anyway`);
        }
      })
    );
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
      }),
      catchError((error) => {
        console.error(`Error downloading model ${connectFileId}:`, error);
        return of(false);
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
    const estimateId = this.estimatesApi.selectedEstimateId();

    // Main processing pipeline with smaller focused operations
    return this.loadConnectFilesForProcessing(connectFileIds).pipe(
      switchMap((connectFilesData) => this.processDataInWorker(connectFilesData, jobModelsList)),
      switchMap((processedData) => this.saveProcessedData(estimateId, processedData)),
      catchError((error) => this.handleProcessingError(error, estimateId))
    );
  }

  /**
   * Load connect files required for processing
   * @param connectFileIds Array of connect file IDs to load
   * @returns Observable of loaded connect files data
   */
  private loadConnectFilesForProcessing(connectFileIds: string[]): Observable<Record<string, ConnectFileItem[]>> {
    return this.loadConnectFiles(connectFileIds).pipe(
      catchError((error) => {
        console.error(`Failed to load connect files: ${error.message || error}`);
        return of({});
      })
    );
  }

  /**
   * Process connect files data in the worker
   * @param connectFilesData Map of connect file data by ID
   * @param modelsList List of models with metadata
   * @returns Observable of processed parent and child items
   */
  private processDataInWorker(
    connectFilesData: Record<string, ConnectFileItem[]>,
    modelsList: Model3D[]
  ): Observable<ProcessConnectFileDataResponse> {
    return this.sendToDataProcessor<ProcessConnectFileDataResponse, ProcessConnectFileDataRequest>(
      DataProcessorMessageType.ProcessConnectFileData,
      {
        connectFilesData,
        modelsList,
      }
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
  private saveProcessedData(estimateId: string, processedData: ProcessConnectFileDataResponse): Observable<boolean> {
    const { parentItems, childItems } = processedData;

    // If no items were processed, return early
    if (!parentItems.length && !childItems.length) {
      console.warn('No items were found or processed from connect files');
      return of(false);
    }

    // Save data using the OPFS manager
    return forkJoin({
      itemsSaved: this.saveEstimateItems(estimateId, parentItems),
      elementsSaved: this.saveEstimateElements(estimateId, childItems),
    }).pipe(
      map(({ itemsSaved, elementsSaved }) => {
        const success = itemsSaved && elementsSaved;

        if (!success) {
          console.error(`Failed to save processed items or elements for estimate ${estimateId}`);
        }

        return success;
      })
    );
  }

  /**
   * Handle errors in the processing pipeline
   * @param error The error that occurred
   * @param estimateId ID of the estimate being processed
   * @returns Observable<false> to indicate failure
   */
  private handleProcessingError(error: unknown, estimateId: string): Observable<false> {
    console.error(
      `Error processing connect file data for estimate ${estimateId}: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
    return of(false);
  }

  /**
   * Project specific fields from a set of ConnectFileItems
   * @param items The ConnectFileItem array to project fields from
   * @param projectFields Optional array of field names to include in the result (defaults to standard fields)
   * @returns Observable of the projected ConnectFileItems
   */
  projectItemFields(
    items: ConnectFileItem[],
    projectFields: (keyof ConnectFileItem)[] = DEFAULT_CONNECT_FILE_ITEM_FIELDS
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
        console.error('Error projecting fields in worker:', error);
        throw error; // Re-throw the error instead of falling back to in-memory projection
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
