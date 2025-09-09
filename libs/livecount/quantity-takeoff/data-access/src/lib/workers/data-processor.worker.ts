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
  ProjectFieldsRequest,
  ProjectFieldsResponse,
  ErrorResponse,
  InitResponse,
  ModelProcessingConfigMap,
  ConnectFileProcessingRequest,
  RecomputeItemPropertiesRequest,
  RecomputeItemPropertiesResponse,
} from '../models/data-processor';
import { ConnectFileItem } from '../models/connect-file-data.interface';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { SegregatedConnectFileItems } from '../models/data-processor';
import { DEFAULT_CONNECT_FILE_ITEM_FIELDS, DEFAULT_PRODUCT_NAME_FIELD } from '../constants/connect-file.constants';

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
        sendResponse<InitResponse>(DataProcessorMessageType.Success, { initialized: true }, requestId);
        break;

      case DataProcessorMessageType.ProjectFields: {
        // Handle field projection operation
        const { items, projectFields = DEFAULT_CONNECT_FILE_ITEM_FIELDS } = payload as ProjectFieldsRequest;

        // Apply field projection to items
        const projectedItems = applyFieldProjection(items, projectFields);

        // Send processed data back to main thread
        sendResponse<ProjectFieldsResponse>(DataProcessorMessageType.Success, { items: projectedItems }, requestId);
        break;
      }

      case DataProcessorMessageType.ProcessConnectFileData: {
        // Process full dataset from multiple connect files
        const request = payload as ProcessConnectFileDataRequest;

        // Process the data and get the results
        const { parentItems, childItems } = processConnectFileDataForModels(request);

        // Send processed data back to main thread
        sendResponse<ProcessConnectFileDataResponse>(
          DataProcessorMessageType.Success,
          {
            parentItems,
            childItems,
          },
          requestId
        );
        break;
      }

      case DataProcessorMessageType.RecomputeItemProperties: {
        // This is used to recompute properties for items based on their child elements
        const request = payload as RecomputeItemPropertiesRequest;

        // Use the specialized method to recompute property values from elements
        const recomputedValues = connectFileProcessor.recomputeItemPropertiesFromElements(request.elements);

        // Send recomputed values back to main thread
        sendResponse<RecomputeItemPropertiesResponse>(
          DataProcessorMessageType.Success,
          {
            recomputedValues,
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

/**
 * Apply field projection to items
 * @param items - The items to project fields for
 * @param projectFields - The fields to include in the projection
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

/**
 * Process connect file data for multiple models
 * @param request - The request containing connect file data and model configurations
 * @returns Segregated connect file items (parent items and child items by parent ID)
 */
function processConnectFileDataForModels(request: ProcessConnectFileDataRequest): SegregatedConnectFileItems {
  // Create a model processing configuration map
  const modelProcessingConfigMap = createModelProcessingConfigMap(request.modelsList);

  // Process and aggregate items from all models
  const allItems = processAllModels(request, modelProcessingConfigMap);

  // Segregate items by parentId
  return connectFileProcessor.segregateItemsByParentId(allItems);
}

/**
 * Create a map of model processing configurations using model ID as the key
 * @param modelsList - List of models with their processing configurations
 * @returns Record mapping model IDs to their processing configurations
 */
function createModelProcessingConfigMap(modelsList: Model3D[]): ModelProcessingConfigMap {
  const modelProcessingConfigMap: ModelProcessingConfigMap = {};

  modelsList.forEach((model) => {
    modelProcessingConfigMap[model.id] = {
      connectFileId: model.connectFileId,
      groupingDefinition: model.groupingDefinition || [],
      selectedItemTypes: model.selectedItemTypes || [],
    };
  });

  return modelProcessingConfigMap;
}

/**
 * Process all models and collect grouped items
 * @param request - The request containing connect file data and model configurations
 * @param modelProcessingConfigMap - Map of model processing configurations
 * @returns Array of processed connect file items
 */
function processAllModels(
  request: ProcessConnectFileDataRequest,
  modelProcessingConfigMap: ModelProcessingConfigMap
): ConnectFileItem[] {
  let allItems: ConnectFileItem[] = [];

  // Process each model by ID
  Object.keys(modelProcessingConfigMap).forEach((modelId) => {
    const { connectFileId, groupingDefinition, selectedItemTypes } = modelProcessingConfigMap[modelId];
    const items = request.connectFilesData[connectFileId];
    const psetDefinitions =
      request.psetDefinitionsForConnectFileIds.find((def) => def.connectFileId === connectFileId)?.pSetDefinitions ||
      [];

    if (!items?.length) return;

    const filteredItems = connectFileProcessor.filterItemsByType(items, selectedItemTypes);

    // Process each item to replace keys containing commas with new keys that include modelId
    const processedItems = processItemKeys(filteredItems, modelId);

    // Determine grouping fields
    const groupByFields = groupingDefinition.length > 0 ? groupingDefinition : [DEFAULT_PRODUCT_NAME_FIELD];

    const processingRequest: ConnectFileProcessingRequest = {
      Items: processedItems, // Use the processed items with model ID appended to property keys
      groupBy: groupByFields,
      modelId,
      isMetricJob: request.isMetricJob,
      changeSetDetails: request.changeSetDetails,
      psetDefinitions,
    };
    // Converts item propert values based on the unit of measurement
    // and aggregates items based on the grouping definition
    const groupedItems = connectFileProcessor.convertAndAggregateItemsByGroup(processingRequest);

    allItems = allItems.concat(groupedItems);
  });
  allItems = [...request.manualTakeoffData, ...allItems];

  return allItems;
}

/**
 * Processes items by transforming keys containing commas to include modelId
 * @param items - The items to process
 * @param modelId - The model ID to append to transformed keys
 * @returns Array of processed items with transformed keys
 */
function processItemKeys(items: ConnectFileItem[], modelId: string): ConnectFileItem[] {
  return items.map((item) => {
    // Find keys with commas
    const commaKeys = Object.keys(item).filter((key) => key.includes(','));

    // If no comma keys, return the original item (optimization)
    if (commaKeys.length === 0) {
      return item;
    }

    // Only create a copy if we need to modify the item
    const processedItem = { ...item };

    // Process each comma key
    for (const key of commaKeys) {
      // Create new key with modelId appended
      const newKey = `${key}_${modelId}`;
      // Copy the value to the new key
      processedItem[newKey] = item[key];
      // Remove the old key
      delete processedItem[key];
    }

    return processedItem;
  });
}
