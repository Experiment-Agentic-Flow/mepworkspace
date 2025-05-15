/**
 * Quantity Takeoff File System Worker
 * Handles OPFS file operations and connect file data processing in a background thread
 */

import { OPFSManager } from './opfs-manager';
import { ConnectFileProcessor } from './connect-file-processor';
import {
  FileSystemMessage,
  FileSystemMessageType,
  ConnectFileLoadRequest,
  ConnectFilesLoadRequest,
  ConnectFileSaveRequest,
  ConnectFileDeleteRequest,
  ConnectFileGroupRequest,
  ModelsMergeRequest,
  ConnectFileExistsRequest,
  ErrorResponse,
  ProcessingSummary,
  InitResponse,
  ConnectFileSaveResponse,
  ConnectFileLoadResponse,
  ConnectFilesLoadResponse,
  ConnectFileListResponse,
  ConnectFileDeleteResponse,
  ConnectFileExistsResponse,
  GroupingResult,
} from './file-system.messages';
import { ConnectFileItem } from '../models/connect-file-data.interface';

// Initialize manager instances
const opfsManager = new OPFSManager();
const connectFileProcessor = new ConnectFileProcessor();
let isInitialized = false;

/**
 * Helper function to send response back to main thread
 * @template T - The payload type
 * @param type - The message type to send
 * @param payload - The strongly typed payload data
 * @param requestId - The original request ID to associate the response with
 */
function sendResponse<T>(type: FileSystemMessageType, payload?: T, requestId?: string) {
  const message: FileSystemMessage = {
    type,
    payload,
    requestId,
  };
  self.postMessage(message);
}

/**
 * Helper function to handle errors
 * @param error - The error that occurred
 * @param operation - The operation that was being performed when the error occurred
 * @param connectFileId - Optional ID of the connect file involved
 * @param requestId - The original request ID to associate the response with
 */
function handleError(error: unknown, operation: FileSystemMessageType, connectFileId?: string, requestId?: string) {
  const errorMessage = error instanceof Error ? error.message : 'Unknown error';
  const errorResponse: ErrorResponse = {
    message: errorMessage,
    operation,
    connectFileId,
  };

  sendResponse<ErrorResponse>(FileSystemMessageType.Error, errorResponse, requestId);
  console.error(`Worker error during ${operation}:`, error);
}

// Process messages from main thread
self.addEventListener('message', async (event: MessageEvent<FileSystemMessage>) => {
  const { type, payload, requestId } = event.data;

  try {
    // Initialize if not done yet (except for Init messages)
    if (type !== FileSystemMessageType.Init && !isInitialized) {
      throw new Error('OPFS Manager not initialized. Call Init first.');
    }

    switch (type) {
      case FileSystemMessageType.Init:
        // Initialize OPFS
        isInitialized = await opfsManager.initialize();
        sendResponse<InitResponse>(
          isInitialized ? FileSystemMessageType.Success : FileSystemMessageType.Error,
          { initialized: isInitialized },
          requestId
        );
        break;

      case FileSystemMessageType.SaveConnectFile: {
        // Save a connect file to OPFS
        const { connectFileId, connectFileData } = payload as ConnectFileSaveRequest;
        const success = await opfsManager.saveConnectFileData(connectFileId, connectFileData);
        sendResponse<ConnectFileSaveResponse>(
          success ? FileSystemMessageType.Success : FileSystemMessageType.Error, 
          { connectFileId, success }, 
          requestId
        );
        break;
      }

      case FileSystemMessageType.LoadConnectFile: {
        // Load a single connect file from OPFS
        const { connectFileId } = payload as ConnectFileLoadRequest;
        const data = await opfsManager.loadConnectFileData(connectFileId);
        sendResponse<ConnectFileLoadResponse>(
          FileSystemMessageType.Success,
          {
            connectFileId,
            data,
          },
          requestId
        );
        break;
      }

      case FileSystemMessageType.LoadConnectFiles: {
        // Load multiple connect files from OPFS
        const { connectFileIds } = payload as ConnectFilesLoadRequest;
        const connectFilesData: Record<string, ConnectFileItem[]> = {};

        // Load each connect file in sequence
        for (const connectFileId of connectFileIds) {
          try {
            connectFilesData[connectFileId] = await opfsManager.loadConnectFileData(connectFileId);
          } catch (connectFileError) {
            console.error(`Error loading connect file ${connectFileId}:`, connectFileError);
            connectFilesData[connectFileId] = null; // Set to null to indicate error
          }
        }

        sendResponse<ConnectFilesLoadResponse>(
          FileSystemMessageType.Success,
          {
            connectFilesData,
          },
          requestId
        );
        break;
      }

      case FileSystemMessageType.ListConnectFiles: {
        // List available connect files in OPFS
        const connectFilesList = await opfsManager.listConnectFiles();
        sendResponse<ConnectFileListResponse>(
          FileSystemMessageType.Success, 
          { connectFilesList }, 
          requestId
        );
        break;
      }

      case FileSystemMessageType.DeleteConnectFile: {
        // Delete a connect file from OPFS
        const { connectFileId } = payload as ConnectFileDeleteRequest;
        const deleted = await opfsManager.deleteConnectFile(connectFileId);
        sendResponse<ConnectFileDeleteResponse>(
          deleted ? FileSystemMessageType.Success : FileSystemMessageType.Error,
          { connectFileId, deleted },
          requestId
        );
        break;
      }
        
      case FileSystemMessageType.ConnectFileExists: {
        // Check if a connect file exists in OPFS
        const { connectFileId } = payload as ConnectFileExistsRequest;
        const exists = await opfsManager.connectFileExists(connectFileId);
        sendResponse<ConnectFileExistsResponse>(
          FileSystemMessageType.Success, 
          { connectFileId, exists }, 
          requestId
        );
        break;
      }

      case FileSystemMessageType.GroupConnectFileItems: {
        // Group items in a connect file based on specified fields
        const { connectFileId, groupBy } = payload as ConnectFileGroupRequest;
        
        // Load the connect file data
        const modelToGroup = await opfsManager.loadConnectFileData(connectFileId);

        // Group the items
        const result = connectFileProcessor.groupItemsWithAggregation(modelToGroup, groupBy);

        // Create result object with shorthand notation
        const groupingResult: GroupingResult = {
          modelId: connectFileId,
          result,
        };

        sendResponse<GroupingResult>(FileSystemMessageType.Success, groupingResult, requestId);
        break;
      }

      case FileSystemMessageType.MergeModels: {
        // Merge multiple models and save results
        const { modelIds, destinationFile } = payload as ModelsMergeRequest;
        const startTime = performance.now();

        // Load all specified models
        const modelDataToMerge: ConnectFileItem[][] = [];
        for (const modelId of modelIds) {
          try {
            const data = await opfsManager.loadConnectFileData(modelId);
            modelDataToMerge.push(data);
          } catch (modelError) {
            console.error(`Error loading model ${modelId} for merge:`, modelError);
          }
        }

        // Merge the models
        const mergedItems = connectFileProcessor.mergeItems(modelDataToMerge);

        // Assign IDs to items that don't have them
        const itemsWithIds = connectFileProcessor.assignItemIds(mergedItems);

        // Save the merged data
        await opfsManager.saveAggregatedData(destinationFile, itemsWithIds);

        // Create a processing summary
        const endTime = performance.now();
        const processedModels = modelIds;
        const totalItems = itemsWithIds.length;
        const totalGroups = 1; // Just one merged file in this case
        const processingTimeMs = endTime - startTime;
        
        const summary: ProcessingSummary = {
          processedModels,
          totalItems,
          totalGroups,
          processingTimeMs,
        };

        sendResponse<ProcessingSummary>(FileSystemMessageType.ProcessingComplete, summary, requestId);
        break;
      }

      default:
        throw new Error(`Unknown message type: ${type}`);
    }
  } catch (error) {
    handleError(error, type, undefined, requestId);
  }
});

// Log when worker starts
console.log('Quantity Takeoff File System Worker started');
