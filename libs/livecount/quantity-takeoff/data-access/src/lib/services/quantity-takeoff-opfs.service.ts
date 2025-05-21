import { Injectable, OnDestroy } from '@angular/core';
import { Observable, Subject, from, of, forkJoin } from 'rxjs';
import { map, catchError, takeUntil, switchMap } from 'rxjs/operators';
import { v4 as uuidv4 } from 'uuid';

// Import data processor message types
import {
  DataProcessorMessage,
  DataProcessorMessageType,
  ProcessConnectFileDataRequest,
  ProcessConnectFileDataResponse,
  InitResponse
} from '../workers/data-processor.messages';

import { ModelMetadata } from '@hcworkspace/livecount/models/model';
import { ConnectFileItem } from '../models/connect-file-data.interface';
import { ConnectFileProcessor } from '../workers/connect-file-processor';
import { OPFSManager } from '../workers/opfs-manager';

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

  constructor(private connectFileProcessor: ConnectFileProcessor) {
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
    this.dataProcessorWorker = new Worker(new URL('../workers/data-processor.worker', import.meta.url), { type: 'module' });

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
   * Initialize the OPFS
   */
  initialize(): Observable<boolean> {
    return of(this.initialized);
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
   * Load estimate elements (child items) from OPFS
   * @param estimateId The ID of the estimate
   * @returns Observable of the loaded child items
   */
  loadEstimateElements(estimateId: string): Observable<ConnectFileItem[]> {
    return from(this.opfsManager.loadEstimateElements(estimateId)).pipe(
      catchError((error) => {
        console.error(`Error loading estimate elements for estimate ${estimateId}:`, error);
        return of([]);
      })
    );
  }

  /**
   * Download connect models from provided metadata URLs and save to OPFS
   * @param modelsMetadata Array of model metadata objects containing dataOceanUrl
   * @returns Observable of boolean indicating whether all downloads were successful
   */
  downloadConnectModels(modelsMetadata: ModelMetadata[]): Observable<boolean> {
    if (!modelsMetadata || modelsMetadata.length === 0) {
      console.warn('No model metadata provided for download');
      return of(false);
    }

    console.log(`Processing ${modelsMetadata.length} models for download`);

    // Process each model individually, checking if it exists before downloading
    const downloadObservables = modelsMetadata.map((metadata) => {
      const connectFileId = metadata.connectFileId;
      const dataUrl = metadata.dataOceanUrl;

      if (!connectFileId || !dataUrl) {
        console.error('Missing required model metadata', { connectFileId, dataUrl });
        return of(false);
      }

      // First check if the model already exists using our direct file existence check
      return from(this.opfsManager.connectFileExists(connectFileId)).pipe(
        switchMap((exists) => {
          // Skip download if model already exists
          if (exists) {
            console.log(`Skipping download for model ${connectFileId} - already exists in OPFS`);
            return of(true);
          }

          console.log(`Downloading model: ${connectFileId}`);
          // Download and save the model
          return from(this.downloadAndSaveConnectFile(connectFileId, dataUrl));
        })
      );
    });

    // Process all models in parallel
    return forkJoin(downloadObservables).pipe(
      map((results) => {
        const successCount = results.filter(Boolean).length;
        console.log(
          `Download operation complete: ${successCount}/${modelsMetadata.length} models processed successfully`
        );
        return successCount === modelsMetadata.length;
      }),
      catchError((error) => {
        console.error('Download operation failed with error:', error);
        return of(false);
      })
    );
  }

  /**
   * Downloads and saves a connect file from a URL
   * Uses async/await for better readability and error handling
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

      console.log(`Successfully downloaded and saved model: ${connectFileId}`);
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
   * @param estimateId The ID of the estimate
   * @param modelsMetadata Array of model metadata objects
   * @returns Observable<boolean> that emits true if successful, false otherwise
   */
  processConnectFileData(estimateId: string, modelsMetadata: ModelMetadata[]): Observable<boolean> {
    if (!modelsMetadata?.length) {
      console.warn('No model metadata provided for processing');
      return of(false);
    }

    const connectFileIds = modelsMetadata.map((metadata) => metadata.connectFileId);

    // Main processing pipeline
    return this.loadConnectFiles(connectFileIds).pipe(
      // Handle errors during file loading
      catchError((error) => {
        console.error(`Failed to load connect files: ${error.message || error}`);
        return of({});
      }),

      // Process data in the worker
      switchMap((connectFilesData) => {
        // Create metadata map for the worker
        const metadataMap: Record<string, { groupingDefinition: string[] }> = {};
        modelsMetadata.forEach(metadata => {
          metadataMap[metadata.connectFileId] = {
            groupingDefinition: metadata.groupingDefinition || []
          };
        });

        // Send data to worker for processing
        return this.sendToDataProcessor<ProcessConnectFileDataResponse, ProcessConnectFileDataRequest>(
          DataProcessorMessageType.ProcessConnectFileData,
          {
            connectFilesData,
            metadataMap
          }
        ).pipe(
          catchError(error => {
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

            if (success) {
              console.log(
                `Successfully processed and saved ${parentItems.length} items and ${childItems.length} elements`
              );
            } else {
              console.error('Failed to save processed items and/or elements');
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
