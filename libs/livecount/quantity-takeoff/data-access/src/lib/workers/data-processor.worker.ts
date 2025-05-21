/**
 * Data Processor Worker
 * Handles connect file data processing in a background thread
 */

import { ConnectFileProcessor } from './connect-file-processor';
import {
  DataProcessorMessage,
  DataProcessorMessageType,
  ProcessConnectFileDataRequest,
  ProcessConnectFileDataResponse,
  ErrorResponse,
  InitResponse,
} from './data-processor.messages';
import { ConnectFileItem } from '../models/connect-file-data.interface';

// Initialize processor instance
const connectFileProcessor = new ConnectFileProcessor();
let isInitialized = false;

/**
 * Helper function to send response back to main thread
 * @template T - The payload type
 * @param type - The message type to send
 * @param payload - The strongly typed payload data
 * @param requestId - The original request ID to associate the response with
 */
function sendResponse<T>(type: DataProcessorMessageType, payload?: T, requestId?: string) {
  const message: DataProcessorMessage = {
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
 * @param requestId - The original request ID to associate the response with
 */
function handleError(error: unknown, operation: DataProcessorMessageType, requestId?: string) {
  const errorMessage = error instanceof Error ? error.message : 'Unknown error';
  const errorResponse: ErrorResponse = {
    message: errorMessage,
    operation,
  };

  sendResponse<ErrorResponse>(DataProcessorMessageType.Error, errorResponse, requestId);
  console.error(`Worker error during ${operation}:`, error);
}

// Process messages from main thread
self.addEventListener('message', async (event: MessageEvent<DataProcessorMessage>) => {
  const { type, payload, requestId } = event.data;

  try {
    // Initialize if not done yet (except for Init messages)
    if (type !== DataProcessorMessageType.Init && !isInitialized) {
      throw new Error('Data Processor not initialized. Call Init first.');
    }

    switch (type) {
      case DataProcessorMessageType.Init:
        // Initialize the processor
        isInitialized = true;
        sendResponse<InitResponse>(
          DataProcessorMessageType.Success,
          { initialized: true },
          requestId
        );
        break;

      case DataProcessorMessageType.ProcessConnectFileData: {
        // Process full dataset from multiple connect files
        const { connectFilesData, metadataMap } = payload as ProcessConnectFileDataRequest;
        
        // Process and aggregate results
        let allItems: ConnectFileItem[] = [];

        // Process each file that was successfully loaded
        Object.entries(connectFilesData).forEach(([connectFileId, items]) => {
          if (!items?.length) return;

          const metadata = metadataMap[connectFileId];
          if (!metadata) return;

          // Determine grouping fields (with proper default)
          const groupByFields =
            metadata.groupingDefinition?.length > 0 ? metadata.groupingDefinition : ['Product Name,Product'];

          // Group items and add to collection
          const groupedItems = connectFileProcessor.groupItemsWithAggregation(items, groupByFields);

          allItems = allItems.concat(groupedItems);
        });

        // Segregate items by parentId
        const { parentItems, childItems } = connectFileProcessor.segregateItemsByParentId(allItems);

        // Send processed data back to main thread
        sendResponse<ProcessConnectFileDataResponse>(
          DataProcessorMessageType.Success,
          {
            parentItems,
            childItems
          },
          requestId
        );
        break;
      }

      default:
        throw new Error(`Unknown message type: ${type}`);
    }
  } catch (error) {
    handleError(error, type, requestId);
  }
});

// Log when worker starts
console.log('Data Processor Worker started');