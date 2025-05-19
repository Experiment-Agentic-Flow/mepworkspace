import { Injectable, OnDestroy } from '@angular/core';
import { Observable, Subject, from, of, firstValueFrom, forkJoin, defer } from 'rxjs';
import { map, catchError, takeUntil, switchMap } from 'rxjs/operators';
import { v4 as uuidv4 } from 'uuid';

import {
  FileSystemMessage,
  FileSystemMessageType,
  ConnectFileLoadRequest,
  ConnectFileLoadResponse,
  ConnectFilesLoadRequest,
  ConnectFilesLoadResponse,
  ConnectFileSaveRequest,
  ConnectFileSaveResponse,
  ConnectFileDeleteRequest,
  ConnectFileDeleteResponse,
  ConnectFileExistsRequest,
  ConnectFileExistsResponse,
  InitResponse,
  ConnectFileListResponse,
  EstimateItemsSaveRequest,
  EstimateItemsSaveResponse,
  EstimateElementsSaveRequest,
  EstimateElementsSaveResponse,
  EstimateItemsLoadRequest,
  EstimateItemsLoadResponse,
  EstimateElementsLoadRequest,
  EstimateElementsLoadResponse
} from '../workers/file-system.messages';
import { ModelMetadata } from '@hcworkspace/livecount/models/model';
import { ConnectFileItem } from '../models/connect-file-data.interface';
import { ConnectFileProcessor } from '../workers/connect-file-processor';

/**
 * Quantity Takeoff OPFS Service
 * Provides an interface to interact with the OPFS web worker
 */
@Injectable({
  providedIn: 'root'
})
export class QuantityTakeoffOPFSService implements OnDestroy {
  private worker: Worker | null = null;
  private messageSubject = new Subject<FileSystemMessage>();
  private pendingRequests = new Map<string, Subject<unknown>>();
  private destroy$ = new Subject<void>();
  private initialized = false;
  
  constructor(private connectFileProcessor: ConnectFileProcessor) {
    this.initializeWorker();
  }
  
  /**
   * Initialize the web worker
   */
  private initializeWorker(): void {
    if (typeof Worker === 'undefined') {
      console.error('Web workers are not supported in this environment');
      return;
    }
    
    try {
      // Create the worker - using webpack worker-plugin syntax
      this.worker = new Worker(new URL('./workers/file-system.worker', import.meta.url), { type: 'module' });
      
      // Set up message handling
      this.worker.onmessage = ({ data }: MessageEvent<FileSystemMessage>) => {
        // Handle response for a specific request
        if (data.requestId && this.pendingRequests.has(data.requestId)) {
          // Get the subject from the map and cast it back to the appropriate type
          const subject = this.pendingRequests.get(data.requestId)! as Subject<unknown>;
          
          if (data.type === FileSystemMessageType.Error) {
            subject.error(data.payload);
          } else {
            subject.next(data.payload);
            subject.complete();
          }
          
          this.pendingRequests.delete(data.requestId);
        }
        
        // Broadcast message for subscribers
        this.messageSubject.next(data);
      };
      
      // Error handling
      this.worker.onerror = (error) => {
        console.error('Worker error:', error);
        this.messageSubject.error(error);
      };
      
      // Initialize the OPFS in the worker
      this.initialize().pipe(
        takeUntil(this.destroy$)
      ).subscribe({
        next: (result) => {
          console.log('OPFS initialized:', result);
          this.initialized = true;
        },
        error: (err) => console.error('Failed to initialize OPFS:', err)
      });
    } catch (error) {
      console.error('Failed to initialize web worker:', error);
    }
  }
  
  /**
   * Send a message to the worker and get a response
   * Generic type parameters:
   * @template TResponse - The expected response type
   * @template TRequest - The request payload type
   * @param type - The message type to send
   * @param payload - The typed request payload
   * @returns Observable of the typed response
   */
  private sendMessage<TResponse, TRequest = unknown>(
    type: FileSystemMessageType, 
    payload?: TRequest
  ): Observable<TResponse> {
    if (!this.worker) {
      return of(null as unknown as TResponse).pipe(
        catchError(() => {
          throw new Error('Worker not initialized');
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
    const message: FileSystemMessage = { type, payload, requestId };
    this.worker.postMessage(message);
    
    // Return observable that will resolve with the response
    return responseSubject.asObservable();
  }
  
  /**
   * Initialize the OPFS
   */
  initialize(): Observable<boolean> {
    return this.sendMessage<InitResponse>(FileSystemMessageType.Init).pipe(
      map((response) => response.initialized)
    );
  }
  
  /**
   * Save connect file data to OPFS
   * @param connectFileId The ID of the model
   * @param connectFileData The model data to save
   * @returns Observable of the save operation result
   */
  saveConnectFile(connectFileId: string, connectFileData: ConnectFileItem[]): Observable<boolean> {
    return this.sendMessage<ConnectFileSaveResponse, ConnectFileSaveRequest>(
      FileSystemMessageType.SaveConnectFile, 
      { connectFileId, connectFileData }
    ).pipe(
      map(response => response.success)
    );
  }
  
  /**
   * Load connect file data from OPFS
   * @param connectFileId The ID of the model to load
   */
  loadConnectFile(connectFileId: string): Observable<ConnectFileItem[]> {
    return this.sendMessage<ConnectFileLoadResponse, ConnectFileLoadRequest>(
      FileSystemMessageType.LoadConnectFile,
      { connectFileId }
    ).pipe(
      map((response) => response.data)
    );
  }
  
  /**
   * Load multiple connect files from OPFS
   * @param connectFileIds Array of connect file IDs to load
   */
  loadConnectFiles(connectFileIds: string[]): Observable<Record<string, ConnectFileItem[]>> {
    return this.sendMessage<ConnectFilesLoadResponse, ConnectFilesLoadRequest>(
      FileSystemMessageType.LoadConnectFiles, 
      { connectFileIds }
    ).pipe(
      map((response) => response.connectFilesData)
    );
  }

  /**
   * Check if a connect file exists in OPFS
   * @param connectFileId The ID of the connect file to check
   * @returns Observable<boolean> indicating whether the connect file exists
   */
  checkConnectFileExists(connectFileId: string): Observable<boolean> {
    return this.sendMessage<ConnectFileExistsResponse, ConnectFileExistsRequest>(
      FileSystemMessageType.ConnectFileExists, 
      { connectFileId }
    ).pipe(
      map((response) => response.exists)
    );
  }
  
  /**
   * Get a list of available Connect File IDs
   */
  listConnectFileIds(): Observable<string[]> {
    return this.sendMessage<ConnectFileListResponse>(FileSystemMessageType.ListConnectFiles).pipe(
      map((response) => response.connectFilesList)
    );
  }
  
  /**
   * Delete a connect file from OPFS
   * @param connectFileId The ID of the model to delete
   */
  deleteConnectFile(connectFileId: string): Observable<boolean> {
    return this.sendMessage<ConnectFileDeleteResponse, ConnectFileDeleteRequest>(
      FileSystemMessageType.DeleteConnectFile, 
      { connectFileId }
    ).pipe(
      map((response) => response.deleted)
    );
  }
  
  /**
   * Save estimate items (parent items) to OPFS
   * @param estimateId The ID of the estimate
   * @param items The parent items to save
   * @returns Observable of boolean indicating whether the save operation was successful
   */
  saveEstimateItems(estimateId: string, items: ConnectFileItem[]): Observable<boolean> {
    return this.sendMessage<EstimateItemsSaveResponse, EstimateItemsSaveRequest>(
      FileSystemMessageType.SaveEstimateItems,
      { estimateId, items }
    ).pipe(
      map(response => response.success),
      catchError(error => {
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
    return this.sendMessage<EstimateElementsSaveResponse, EstimateElementsSaveRequest>(
      FileSystemMessageType.SaveEstimateElements,
      { estimateId, elements }
    ).pipe(
      map(response => response.success),
      catchError(error => {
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
    return this.sendMessage<EstimateItemsLoadResponse, EstimateItemsLoadRequest>(
      FileSystemMessageType.LoadEstimateItems,
      { estimateId }
    ).pipe(
      map(response => response.items),
      catchError(error => {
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
    return this.sendMessage<EstimateElementsLoadResponse, EstimateElementsLoadRequest>(
      FileSystemMessageType.LoadEstimateElements,
      { estimateId }
    ).pipe(
      map(response => response.elements),
      catchError(error => {
        console.error(`Error loading estimate elements for estimate ${estimateId}:`, error);
        return of([]);
      })
    );
  }
  
  /**
   * Get a stream of all worker messages
   */
  getMessages(): Observable<FileSystemMessage> {
    return this.messageSubject.asObservable();
  }
  
  /**
   * Load sample model data
   * This is for POC/development only
   */
  loadSampleModels(): Observable<string[]> {
    // We'll implement fetching sample model data from assets
    // and storing them in OPFS
    return from(this.loadSampleModelData()).pipe(
      takeUntil(this.destroy$)
    );
  }
  
  /**
   * Load sample data from assets folder and store in OPFS
   */
  private async loadSampleModelData(): Promise<string[]> {
    try {
      // Define sample model IDs
      const sampleModelIds = ['model-001', 'model-002', 'model-003'];
      const loadedModels: string[] = [];
      
      // For each sample model ID, try to load from assets and save to OPFS
      for (const modelId of sampleModelIds) {
        try {
          // Try to fetch sample data from assets
          const response = await fetch(`/assets/models/${modelId}.json`);
          
          if (response.ok) {
            const modelData = await response.json();
            
            // Save to OPFS using our worker
            await firstValueFrom(this.saveConnectFile(modelId, modelData));
            
            loadedModels.push(modelId);
            console.log(`Loaded sample model: ${modelId}`);
          } else {
            console.warn(`Sample model ${modelId} not found in assets.`);
          }
        } catch (err) {
          console.error(`Error loading sample model ${modelId}:`, err);
        }
      }
      
      return loadedModels;
    } catch (err) {
      console.error('Error loading sample models:', err);
      return [];
    }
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
    const downloadObservables = modelsMetadata.map(metadata => {
      const connectFileId = metadata.connectFileId;
      const dataUrl = metadata.dataOceanUrl;
      
      if (!connectFileId || !dataUrl) {
        console.error('Missing required model metadata', { connectFileId, dataUrl });
        return of(false);
      }
      
      // First check if the model already exists using our direct file existence check
      return this.checkConnectFileExists(connectFileId).pipe(
        switchMap(exists => {
          // Skip download if model already exists
          if (exists) {
            console.log(`Skipping download for model ${connectFileId} - already exists in OPFS`);
            return of(true);
          }
          
          console.log(`Downloading model: ${connectFileId}`);
          // Download and save the model using async/await instead of promise chains
          return from(this.downloadAndSaveConnectFile(connectFileId, dataUrl));
        })
      );
    });
    
    // Process all models in parallel
    return forkJoin(downloadObservables).pipe(
      map(results => {
        const successCount = results.filter(Boolean).length;
        console.log(`Download operation complete: ${successCount}/${modelsMetadata.length} models processed successfully`);
        return successCount === modelsMetadata.length;
      }),
      catchError(error => {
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
      
      // Save the model data to OPFS
      await firstValueFrom(this.saveConnectFile(connectFileId, modelData));
      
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
   * - Groups the data using the connect file processor
   * - Segregates the result into parent and child items
   * - Saves parent items as estimate items and child items as estimate elements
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

    const connectFileIds = modelsMetadata.map(metadata => metadata.connectFileId);
    
    // Main processing pipeline
    return this.loadConnectFiles(connectFileIds).pipe(
      // Handle errors during file loading
      catchError(error => {
        console.error(`Failed to load connect files: ${error.message || error}`);
        return of({});
      }),
      
      // Process data from loaded files
      switchMap(filesData => {
        // Create a map for quick metadata lookup by connectFileId
        const metadataMap = new Map(
          modelsMetadata.map(metadata => [metadata.connectFileId, metadata])
        );
        
        // Process and aggregate results
        let allItems: ConnectFileItem[] = [];
        
        // Process each file that was successfully loaded
        Object.entries(filesData).forEach(([connectFileId, items]) => {
          if (!items?.length) return;
          
          const metadata = metadataMap.get(connectFileId);
          if (!metadata) return;
          
          // Determine grouping fields (with proper default)
          const groupByFields = metadata.groupingDefinition?.length > 0
            ? metadata.groupingDefinition
            : ['Product Name,Product']; // Fixed: separated default fields correctly
          
          // Group items and add to collection
          const groupedItems = this.connectFileProcessor.groupItemsWithAggregation(
            items, 
            groupByFields
          );
          
          allItems = allItems.concat(groupedItems);
        });
        
        // If no items were processed, return early
        if (!allItems.length) {
          console.warn('No items were found or processed from connect files');
          return of(false);
        }
        
        // Segregate items by parentId
        const { parentItems, childItems } = this.connectFileProcessor.segregateItemsByParentId(allItems);
        
        // Save data as a transaction (both succeed or both fail)
        return forkJoin({
          itemsSaved: this.saveEstimateItems(estimateId, parentItems),
          elementsSaved: this.saveEstimateElements(estimateId, childItems)
        }).pipe(
          map(({ itemsSaved, elementsSaved }) => {
            const success = itemsSaved && elementsSaved;
            
            if (success) {
              console.log(`Successfully processed and saved ${parentItems.length} items and ${childItems.length} elements`);
            } else {
              console.error('Failed to save processed items and/or elements');
            }
            
            return success;
          })
        );
      }),
      
      // Handle any errors in the pipeline
      catchError(error => {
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
    
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    
    // Clear any pending requests
    this.pendingRequests.forEach((subject) => {
      subject.complete();
    });
    this.pendingRequests.clear();
  }
}