import { Injectable, OnDestroy } from '@angular/core';
import { Observable, Subject, from, of, forkJoin } from 'rxjs';
import { map, catchError, takeUntil, switchMap, filter, take } from 'rxjs/operators';
import { v4 as uuidv4 } from 'uuid';

// Import data processor message types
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
import { OPFSManager } from '../workers/opfs-manager';
import { Model3D } from '@hcworkspace/livecount/models/model';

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

  // File storage operations handled directly in the service
  private opfsManager: OPFSManager;
  private initialized = false;

  constructor() {
    this.opfsManager = new OPFSManager();
    this.initializeOPFS();
    this.initializeWorker();
  }

  /**
   * Initialize OPFS directly in the service
   */
  private async initializeOPFS(): Promise<void> {
    try {
      this.initialized = await this.opfsManager.initialize();
      console.log('OPFS initialized in service:', this.initialized);
    } catch (error) {
      console.error('Failed to initialize OPFS in service:', error);
      this.initialized = false;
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

    // Create the data processor worker for data processing tasks only
    this.dataProcessorWorker = new Worker(new URL('../workers/data-processor.worker', import.meta.url), {
      type: 'module',
    });

    // Set up message handling for data processor worker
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

    // Error handling for data processor worker
    this.dataProcessorWorker.onerror = (error) => {
      console.error('Data processor worker error:', error);
    };

    // Initialize the data processor worker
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
    const requestId = uuidv4();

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
   * @param connectFileId The ID of the model
   * @param connectFileData The model data to save
   * @returns Observable of the save operation result
   */
  saveConnectFile(connectFileId: string, connectFileData: ConnectFileItem[]): Observable<boolean> {
    return from(this.opfsManager.saveConnectFileData(connectFileId, connectFileData));
  }

  /**
   * Load connect file data from OPFS
   * @param connectFileId The ID of the model to load
   */
  loadConnectFile(connectFileId: string): Observable<ConnectFileItem[]> {
    return from(this.opfsManager.loadConnectFileData(connectFileId));
  }

  /**
   * Load multiple connect files from OPFS
   * @param connectFileIds Array of connect file IDs to load
   */
  loadConnectFiles(connectFileIds: string[]): Observable<Record<string, ConnectFileItem[]>> {
    // Create a map of promises to load each connect file
    const loadPromises = connectFileIds.map(async (connectFileId) => {
      try {
        const data = await this.opfsManager.loadConnectFileData(connectFileId);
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
    return from(this.opfsManager.connectFileExists(connectFileId));
  }

  /**
   * Get a list of available Connect File IDs
   */
  listConnectFileIds(): Observable<string[]> {
    return from(this.opfsManager.listConnectFiles());
  }

  /**
   * Delete a connect file from OPFS
   * @param connectFileId The ID of the model to delete
   */
  deleteConnectFile(connectFileId: string): Observable<boolean> {
    return from(this.opfsManager.deleteConnectFile(connectFileId));
  }

  /**
   * Save estimate items (parent items) to OPFS
   * @param estimateId The ID of the estimate
   * @param items The parent items to save
   * @returns Observable of boolean indicating whether the save operation was successful
   */
  saveEstimateItems(estimateId: string, items: ConnectFileItem[]): Observable<boolean> {
    return from(this.opfsManager.saveEstimateItems(estimateId, items)).pipe(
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
    return from(this.opfsManager.saveEstimateElements(estimateId, elements)).pipe(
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
    return from(this.opfsManager.loadEstimateItems(estimateId)).pipe(
      catchError((error) => {
        console.error(`Error loading estimate items for estimate ${estimateId}:`, error);
        return of([]);
      })
    );
  }

  /**
   * Load estimate elements (child items) from OPFS, optionally filtered by parentId
   * and with field projection
   * @param estimateId The ID of the estimate
   * @param parentId Optional parent ID to filter elements
   * @param projectFields Optional array of field names to include in the result (projection)
   * @returns Observable of the loaded child items, filtered if parentId is provided and projected if fields are specified
   */
  loadEstimateElements(
    estimateId: string,
    parentId?: string,
    projectFields: (keyof ConnectFileItem)[] = DEFAULT_CONNECT_FILE_ITEM_FIELDS
  ): Observable<ConnectFileItem[]> {
    return from(this.opfsManager.loadEstimateElements(estimateId)).pipe(
      map((elements) => {
        // Filter by parentId if provided
        return parentId ? elements.filter((element) => element.parentId === parentId) : elements;
      }),
      // Use the worker-based projection method for better performance
      switchMap((filteredElements) => {
        // If no projection needed or no elements to process, return as-is
        if (!projectFields || projectFields.length === 0 || filteredElements.length === 0) {
          return of(filteredElements);
        }

        // Offload projection to the worker thread
        return this.projectItemFields(filteredElements, projectFields);
      }),
      catchError((error) => {
        console.error(`Error loading estimate elements for estimate ${estimateId}:`, error);
        return of([]);
      })
    );
  }

  /**
   * Download connect models from provided metadata URLs and save to OPFS
   * @param jobModelsList Array of model objects containing connectFileId and fileDownloadUrl
   * @returns Observable of boolean indicating whether all downloads were successful
   */
  downloadConnectModels(jobModelsList: Model3D[]): Observable<boolean> {
    const estimateId = jobModelsList?.[0]?.estimateId;
    jobModelsList = [
      {
        id: jobModelsList?.[0]?.id || 'model-001',
        estimateId: estimateId,
        connectFileId: 'connect-file-001',
        groupingDefinition: ['Product Name,Product'],
        fileDownloadUrl:
          'https://us-aws-ro.stage.fileservice.trimblecloud.com/fs_s/599bf28c-8563-45ed-8dea-d7c5e4bf4fb5.fc3518ad-ffd9-4405-a8ff-29162e355514?response-content-disposition=attachment%3B+filename%3D%22OSOuEMBQsxU.json%22%3B+filename%2A%3Dutf-8%27%27OSOuEMBQsxU.json&response-content-type=text%2Fplain&Policy=eyJTdGF0ZW1lbnQiOlt7IlJlc291cmNlIjoiaHR0cHM6Ly91cy1hd3Mtcm8uc3RhZ2UuZmlsZXNlcnZpY2UudHJpbWJsZWNsb3VkLmNvbS9mc19zLzU5OWJmMjhjLTg1NjMtNDVlZC04ZGVhLWQ3YzVlNGJmNGZiNS5mYzM1MThhZC1mZmQ5LTQ0MDUtYThmZi0yOTE2MmUzNTU1MTQ~cmVzcG9uc2UtY29udGVudC1kaXNwb3NpdGlvbj1hdHRhY2htZW50JTNCK2ZpbGVuYW1lJTNEJTIyT1NPdUVNQlFzeFUuanNvbiUyMiUzQitmaWxlbmFtZSUyQSUzRHV0Zi04JTI3JTI3T1NPdUVNQlFzeFUuanNvbiZyZXNwb25zZS1jb250ZW50LXR5cGU9dGV4dCUyRnBsYWluIiwiQ29uZGl0aW9uIjp7IkRhdGVMZXNzVGhhbiI6eyJBV1M6RXBvY2hUaW1lIjoxNzQ4OTI4MTc3fX19XX0_&Signature=osG0Y-FBtG6EFO-qSY1Dtq4XgIw3KsJxRIUol1PtWO0QY3CyYqvvlt0X9QVWDSDocnh0ls8OggaLvMngDMP5gUKXw-Zwg7gfwAshq10EEGO3m2yMqSEu2YrkGaTQkjjwBTrSE9LaIAuSgj2dV2T7brUZxO66XjxWTn0zDqz3GI-m6xXVlwUqwpFFvSnlZZyefpkKGvK2zeDzJSfkwOwkqMPA6lYR76SwYhvbdfmOCLc4qn3sekK961Iumn7sMc2bUbbFjQspcloJ4AYmgufqCL4PlJWA7W9F3iUnGS4e8myEl3Ek06YHMsAFhhQ7W8BXzEoqNn4eNHyXXbthM0ITog__&Key-Pair-Id=APKAJJH2YHAR4EAJ5QPQ',
      } as Model3D,
    ];

    if (!jobModelsList || jobModelsList.length === 0) {
      console.warn('No models provided for download');
      return of(false);
    }

    // Process each model individually, checking if it exists before downloading
    const downloadObservables = jobModelsList.map((model) => {
      const connectFileId = model.connectFileId;
      const downloadUrl = model.fileDownloadUrl;

      if (!connectFileId || !downloadUrl) {
        console.error('Missing required model metadata', { connectFileId, fileDownloadUrl: downloadUrl });
        return of(false);
      }

      // First check if the model already exists using our direct file existence check
      return from(this.opfsManager.connectFileExists(connectFileId)).pipe(
        switchMap((exists) => {
          // Skip download if model already exists
          if (exists) {
            return of(true);
          }

          // Download and save the model
          return from(this.downloadAndSaveConnectFile(connectFileId, downloadUrl));
        })
      );
    });

    // Process all models in parallel
    return forkJoin(downloadObservables).pipe(
      map((results) => {
        const successCount = results.filter(Boolean).length;
        return successCount === jobModelsList.length;
      }),
      catchError((error) => {
        console.error('Download operation failed with error:', error);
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
      await this.opfsManager.saveConnectFileData(connectFileId, modelData);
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
   * - Saves the processed data directly in the service
   *
   * @param jobModelsList Array of model objects containing connectFileId and groupingDefinition
   * @returns Observable<boolean> that emits true if successful, false otherwise
   */
  processConnectFilesData(jobModelsList: Model3D[]): Observable<boolean> {
    const selectedEstimateId = jobModelsList?.[0]?.estimateId;
    jobModelsList = [
      {
        id: jobModelsList?.[0]?.id || 'model-001',
        estimateId: selectedEstimateId,
        connectFileId: 'connect-file-001',
        groupingDefinition: ['Product Name,Product'],
        fileDownloadUrl:
          'https://us-aws-ro.stage.fileservice.trimblecloud.com/fs_s/599bf28c-8563-45ed-8dea-d7c5e4bf4fb5.fc3518ad-ffd9-4405-a8ff-29162e355514?response-content-disposition=attachment%3B+filename%3D%22OSOuEMBQsxU.json%22%3B+filename%2A%3Dutf-8%27%27OSOuEMBQsxU.json&response-content-type=text%2Fplain&Policy=eyJTdGF0ZW1lbnQiOlt7IlJlc291cmNlIjoiaHR0cHM6Ly91cy1hd3Mtcm8uc3RhZ2UuZmlsZXNlcnZpY2UudHJpbWJsZWNsb3VkLmNvbS9mc19zLzU5OWJmMjhjLTg1NjMtNDVlZC04ZGVhLWQ3YzVlNGJmNGZiNS5mYzM1MThhZC1mZmQ5LTQ0MDUtYThmZi0yOTE2MmUzNTU1MTQ~cmVzcG9uc2UtY29udGVudC1kaXNwb3NpdGlvbj1hdHRhY2htZW50JTNCK2ZpbGVuYW1lJTNEJTIyT1NPdUVNQlFzeFUuanNvbiUyMiUzQitmaWxlbmFtZSUyQSUzRHV0Zi04JTI3JTI3T1NPdUVNQlFzeFUuanNvbiZyZXNwb25zZS1jb250ZW50LXR5cGU9dGV4dCUyRnBsYWluIiwiQ29uZGl0aW9uIjp7IkRhdGVMZXNzVGhhbiI6eyJBV1M6RXBvY2hUaW1lIjoxNzQ4OTI4MTc3fX19XX0_&Signature=osG0Y-FBtG6EFO-qSY1Dtq4XgIw3KsJxRIUol1PtWO0QY3CyYqvvlt0X9QVWDSDocnh0ls8OggaLvMngDMP5gUKXw-Zwg7gfwAshq10EEGO3m2yMqSEu2YrkGaTQkjjwBTrSE9LaIAuSgj2dV2T7brUZxO66XjxWTn0zDqz3GI-m6xXVlwUqwpFFvSnlZZyefpkKGvK2zeDzJSfkwOwkqMPA6lYR76SwYhvbdfmOCLc4qn3sekK961Iumn7sMc2bUbbFjQspcloJ4AYmgufqCL4PlJWA7W9F3iUnGS4e8myEl3Ek06YHMsAFhhQ7W8BXzEoqNn4eNHyXXbthM0ITog__&Key-Pair-Id=APKAJJH2YHAR4EAJ5QPQ',
      } as Model3D,
    ];

    if (!jobModelsList?.length) {
      console.warn('No job models provided for processing');
      return of(false);
    }

    const connectFileIds = jobModelsList.map((model) => model.connectFileId);
    const estimateId = jobModelsList[0].estimateId;
    if (!estimateId) {
      console.error('Estimate ID is missing in job models list');
      return of(false);
    }

    // Main processing pipeline
    return this.loadConnectFiles(connectFileIds).pipe(
      // Handle errors during file loading
      catchError((error) => {
        console.error(`Failed to load connect files: ${error.message || error}`);
        return of({});
      }),

      // Process data in the worker
      switchMap((connectFilesData) => {
        // Send data to worker for processing, including full model information
        return this.sendToDataProcessor<ProcessConnectFileDataResponse, ProcessConnectFileDataRequest>(
          DataProcessorMessageType.ProcessConnectFileData,
          {
            connectFilesData,
            modelsList: jobModelsList, // Send the complete models list to the worker
          }
        ).pipe(
          catchError((error) => {
            console.error('Error processing data in worker:', error);
            return of({ parentItems: [], childItems: [] });
          })
        );
      }),

      // Save processed data
      switchMap(({ parentItems, childItems }) => {
        // If no items were processed, return early
        if (!parentItems.length && !childItems.length) {
          console.warn('No items were found or processed from connect files');
          return of(false);
        }

        // Save data directly with the OPFS manager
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
      }),

      // Handle any errors in the pipeline
      catchError((error) => {
        console.error(`Error processing connect file data for estimate ${estimateId}: ${error.message || error}`);
        return of(false);
      })
    );
  }

  /**
   * Project specific fields from a set of ConnectFileItems
   * This offloads the projection work to the worker thread for better performance
   *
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

    // // If worker is not available, fall back to in-memory projection
    // if (!this.dataProcessorWorker) {
    //   return of(applyFieldProjection(items, projectFields));
    // }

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
        // Fall back to in-memory projection on error
        return of(applyFieldProjection(items, projectFields));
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

/**
 * Apply field projection to a set of items
 * @param items The items to apply projection to
 * @param projectFields The fields to include in the projection
 * @returns The items with only the specified fields
 */
function applyFieldProjection(items: ConnectFileItem[], projectFields: (keyof ConnectFileItem)[]): ConnectFileItem[] {
  if (!projectFields || projectFields.length === 0) {
    return items;
  }

  return items.map((item) => {
    const projectedItem: ConnectFileItem = {} as ConnectFileItem;
    projectFields.forEach((field) => {
      if (item[field] !== undefined) {
        projectedItem[field] = item[field];
      }
    });
    return projectedItem;
  });
}
