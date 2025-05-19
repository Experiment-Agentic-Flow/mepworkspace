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
  ConnectFileExistsRequest,
  ErrorResponse,
  InitResponse,
  ConnectFileSaveResponse,
  ConnectFileLoadResponse,
  ConnectFilesLoadResponse,
  ConnectFileListResponse,
  ConnectFileDeleteResponse,
  ConnectFileExistsResponse,
  EstimateItemsSaveRequest,
  EstimateItemsSaveResponse,
  EstimateElementsSaveRequest,
  EstimateElementsSaveResponse,
  EstimateItemsLoadRequest,
  EstimateItemsLoadResponse,
  EstimateElementsLoadRequest,
  EstimateElementsLoadResponse,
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
          exists ? FileSystemMessageType.Success : FileSystemMessageType.Error, 
          { connectFileId, exists }, 
          requestId
        );
        break;
      }

      case FileSystemMessageType.SaveEstimateItems: {
        // Save parent items for an estimate
        const { estimateId, items } = payload as EstimateItemsSaveRequest;
        const success = await opfsManager.saveEstimateItems(estimateId, items);
        if (success) {
          sendResponse<EstimateItemsSaveResponse>(
            FileSystemMessageType.Success,
            { 
              estimateId, 
              itemCount: items.length,
              success: true
            },
            requestId
          );
        } else {
          handleError(
            new Error(`Failed to save estimate items for ${estimateId}`),
            type,
            undefined,
            requestId
          );
        }
        break;
      }

      case FileSystemMessageType.SaveEstimateElements: {
        // Save child elements for an estimate
        const { estimateId, elements } = payload as EstimateElementsSaveRequest;
        const success = await opfsManager.saveEstimateElements(estimateId, elements);
        if (success) {
          sendResponse<EstimateElementsSaveResponse>(
            FileSystemMessageType.Success,
            { 
              estimateId, 
              elementCount: elements.length,
              success: true
            },
            requestId
          );
        } else {
          handleError(
            new Error(`Failed to save estimate elements for ${estimateId}`),
            type,
            undefined,
            requestId
          );
        }
        break;
      }
      
      case FileSystemMessageType.LoadEstimateItems: {
        // Load parent items for an estimate
        const { estimateId } = payload as EstimateItemsLoadRequest;
        try {
          const items = await opfsManager.loadEstimateItems(estimateId);
          sendResponse<EstimateItemsLoadResponse>(
            FileSystemMessageType.Success,
            { 
              estimateId, 
              items
            },
            requestId
          );
        } catch (error) {
          handleError(
            error,
            type,
            undefined,
            requestId
          );
        }
        break;
      }

      case FileSystemMessageType.LoadEstimateElements: {
        // Load child elements for an estimate
        const { estimateId } = payload as EstimateElementsLoadRequest;
        try {
          const elements = await opfsManager.loadEstimateElements(estimateId);
          sendResponse<EstimateElementsLoadResponse>(
            FileSystemMessageType.Success,
            { 
              estimateId, 
              elements
            },
            requestId
          );
        } catch (error) {
          handleError(
            error,
            type,
            undefined,
            requestId
          );
        }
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
