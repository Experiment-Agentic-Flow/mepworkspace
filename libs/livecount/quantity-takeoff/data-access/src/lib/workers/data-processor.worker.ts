/**
 * Data Processor Worker
 * Handles connect file data processing in a background thread
 */

import { ConnectFileProcessor } from './connect-file-processor';
import { OPFSService } from '../services/opfs.service';
import {
  DataProcessorMessage,
  DataProcessorMessageType,
  ProcessConnectFileDataResponse,
  DownloadAndProcessConnectFileDataRequest,
  ProjectFieldsRequest,
  ProjectFieldsResponse,
  ErrorResponse,
  InitResponse,
  ModelProcessingConfigMap,
  ConnectFileProcessingRequest,
  RecomputeItemPropertiesRequest,
  RecomputeItemPropertiesResponse,
  ConnectFileDataProcessingRequest,
} from '../models/data-processor';
import { ConnectFileItem } from '../models/connect-file-data.interface';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { SegregatedConnectFileItems } from '../models/data-processor';
import { DEFAULT_CONNECT_FILE_ITEM_FIELDS, DEFAULT_PRODUCT_NAME_FIELD } from '../constants/connect-file.constants';
import { ConnectFilePsetDefinition, ConnectFileVersion } from '@hcworkspace/livecount/quantity-takeoff/model';
import { ChangeSetDetails } from '../models/change-set-details';
import { ProcessingMetadata } from '../models/processing-metadata.interface';
import { resolveParentSourceFileId } from '../utils/connect-file-processor.utils';
import { generateChecksum, generateModelChecksums, areChecksumsEqual } from '../utils/checksum.util';

/**
 * Worker-local interface for data checksums (mirrors service-side DataChecksums)
 */
interface DataChecksums {
  changeSetChecksum: string;
  manualTakeoffChecksum: string;
  modelChecksums: Record<string, string>;
}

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
  // Security: Verify the origin of the received message
  // Note: In Web Workers, event.origin is typically an empty string ('') for messages
  // from the parent thread. Only verify origin if it's explicitly set (cross-origin scenarios).
  // For same-origin worker-parent communication, validate message structure instead.
  if (event.origin !== '' && event.origin !== self.location.origin) {
    console.error('Message received from untrusted origin:', event.origin);
    return;
  }

  // Verify the message has the expected structure
  if (!event.data || typeof event.data !== 'object' || !event.data.type) {
    console.error('Invalid message received: missing required properties');
    return;
  }

  const { type, payload, requestId } = event.data;

  // Validate that message type is from our expected enum
  if (!Object.values(DataProcessorMessageType).includes(type)) {
    console.error('Invalid message type received:', type);
    sendResponse<ErrorResponse>(
      DataProcessorMessageType.Error,
      {
        message: `Unknown message type: ${type}`,
        operation: type,
      },
      requestId
    );
    return;
  }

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

      case DataProcessorMessageType.DownloadAndProcessConnectFileData: {
        // Download models directly in the worker, process, and save to OPFS
        const request = payload as DownloadAndProcessConnectFileDataRequest;
        const opfsService = new OPFSService();

        try {
          const success = await downloadAndProcessConnectFiles(request, opfsService);

          sendResponse<ProcessConnectFileDataResponse>(DataProcessorMessageType.Success, { success }, requestId);
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          console.error('Error in download-and-process:', errorMessage);

          sendResponse<ProcessConnectFileDataResponse>(
            DataProcessorMessageType.Error,
            { success: false, errorMessage },
            requestId
          );
        }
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
function processConnectFileDataForModels(request: ConnectFileDataProcessingRequest): SegregatedConnectFileItems {
  // Create model processing configuration map
  const modelProcessingConfigMap = createModelProcessingConfigMap(request.modelsList);

  // Process and aggregate items from all models (or just manual items if no models)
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
      connectFileId: model.activeVersion.connectFileId,
      activeVersionId: model.activeVersion.connectVersionId,
      groupingDefinition: model.groupingDefinition || [],
      selectedItemTypes: model.selectedItemTypes || [],
    };
  });

  return modelProcessingConfigMap;
}

/**
 * Enriches manual-only parent items with source file ID from their child elements.
 * Reuses resolveParentSourceFileId from connect-file-utils.
 *
 * @param manualOnlyItems - Combined array of manual parent items and their child elements
 * @returns A new array with sourceFileId populated on parents that have children
 */
function assignSourceIdToParent(manualOnlyItems: ConnectFileItem[]): ConnectFileItem[] {
  const childrenMap = new Map<string, ConnectFileItem[]>();

  // Single pass to group children by parentId
  for (const item of manualOnlyItems) {
    if (item.parentId) {
      const group = childrenMap.get(item.parentId) ?? [];
      group.push(item);
      childrenMap.set(item.parentId, group);
    }
  }

  // If no children exist, no parents can be enriched; return original array
  if (childrenMap.size === 0) return manualOnlyItems;

  // Map over the original items to maintain the original order
  return manualOnlyItems.map((item) => {
    // Only process items that are parents (no parentId) and have children in our map
    const children = childrenMap.get(item.id!);

    if (!item.parentId && children?.length) {
      const sourceId = resolveParentSourceFileId(children);
      
      // Return a new object only if the parent needs the sourceId
      return { 
        ...item, 
        sourceFileId: sourceId 
      };
    }

    // Return the original reference if no changes are needed (preserves memory)
    return item;
  });
}

/**
 * Process all models and collect grouped items
 * @param request - The request containing connect file data and model configurations
 * @param modelProcessingConfigMap - Map of model processing configurations
 * @returns Array of processed connect file items
 */
function processAllModels(
  request: ConnectFileDataProcessingRequest,
  modelProcessingConfigMap: ModelProcessingConfigMap
): ConnectFileItem[] {
  const allItems: ConnectFileItem[] = [];

  // Separate manual-only hierarchy from 3D-linked manual elements
  const { manualOnlyItems, threeDLinkedManualElements } = separateManualTakeoffData(request.manualTakeoffData);

  // Process each model by ID
  Object.keys(modelProcessingConfigMap).forEach((modelId) => {
    const { activeVersionId, groupingDefinition, selectedItemTypes } = modelProcessingConfigMap[modelId];
    const items = request.connectFilesData ? request.connectFilesData[activeVersionId] : [];
    const psetDefinitions =
      (request.psetDefinitions?.find((def) => def.connectVersionId === activeVersionId)?.pSetDefinitions) ||
      [];

    if (!items?.length) return;

    const filteredItems = connectFileProcessor.filterAndClassifyItemsByIfcClass(
      items,
      request.estimateIndustry,
      selectedItemTypes
    );

    // Process each item to replace keys containing commas with new keys that include modelId
    const processedItems = processItemKeys(filteredItems, modelId);
    // Merge manual elements that belong to this 3D model (before conversion & aggregation)
    const manualElementsForModel = threeDLinkedManualElements.get(modelId) || [];
    for (let i = 0; i < manualElementsForModel.length; i++) {
      processedItems.push(manualElementsForModel[i]);
    }

    // Determine grouping fields
    const groupByFields = groupingDefinition.length > 0 ? groupingDefinition : [DEFAULT_PRODUCT_NAME_FIELD];

    const processingRequest: ConnectFileProcessingRequest = {
      Items: processedItems, // Use the processed items with model ID appended to property keys
      groupBy: groupByFields,
      modelId,
      estimateId: request.estimateId,
      isMetricJob: request.isMetricJob,
      changeSetDetails: request.changeSetDetails || [],
      psetDefinitions,
    };
    // Converts item property values based on the unit of measurement
    // and aggregates items based on the grouping definition (includes manual elements now)
    const groupedItems = connectFileProcessor.convertAndAggregateItemsByGroup(processingRequest);

    for (let i = 0; i < groupedItems.length; i++) {
      allItems.push(groupedItems[i]);
    }
  });
  // Add manual-only hierarchy (manual items + their elements) at the start
  if (manualOnlyItems.length > 0) {
    const enrichedManualItems = assignSourceIdToParent(manualOnlyItems);
    // Prepend manual items: unshift the enriched items to the front
    for (let i = enrichedManualItems.length - 1; i >= 0; i--) {
      allItems.unshift(enrichedManualItems[i]);
    }
  }

  return allItems;
}

/**
 * Separates manual takeoff data into pure manual hierarchy and 3D-linked manual elements
 * Manual elements with jobModelId belong to 3D items and need to participate in aggregation
 * Manual items and manual elements without jobModelId form the manual-only hierarchy
 *
 * @param manualTakeoffData - Combined manual items and elements
 * @returns Object containing separated manual-only hierarchy and 3D-linked manual elements grouped by jobModelId
 */
function separateManualTakeoffData(manualTakeoffData?: ConnectFileItem[]): {
  manualOnlyItems: ConnectFileItem[];
  threeDLinkedManualElements: Map<string, ConnectFileItem[]>;
} {
  if (!manualTakeoffData || manualTakeoffData.length === 0) {
    return {
      manualOnlyItems: [],
      threeDLinkedManualElements: new Map(),
    };
  }

  const manualOnlyItems: ConnectFileItem[] = [];
  const threeDLinkedManualElements = new Map<string, ConnectFileItem[]>();

  for (const item of manualTakeoffData) {
    // If item has jobModelId, it's a manual element under a 3D item
    if (item.jobModelId) {
      const modelElements = threeDLinkedManualElements.get(item.jobModelId) || [];
      modelElements.push(item);
      threeDLinkedManualElements.set(item.jobModelId, modelElements);
    } else {
      // Otherwise, it's part of the manual-only hierarchy (manual items + their child elements)
      manualOnlyItems.push(item);
    }
  }

  return { manualOnlyItems, threeDLinkedManualElements };
}

/**
 * Processes items by transforming keys containing commas to include modelId
 * @param items - The items to process
 * @param modelId - The model ID to append to transformed keys
 * @returns Array of processed items with transformed keys
 */
function processItemKeys(items: ConnectFileItem[], modelId: string): ConnectFileItem[] {
  for (const item of items) {
    // Find keys with commas
    const keys = Object.keys(item);
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      if (!key.includes(',')) continue;

      // Create new key with modelId appended and copy value
      item[`${key}_${modelId}`] = item[key];
      // Remove the old key
      delete item[key];
    }
  }
  return items;
}

/**
 * Saves processed data back to OPFS storage
 *
 * @param estimateId The estimate ID to save data for
 * @param processedData The processed data to save
 * @param opfsService The OPFS service to use for file access
 * @returns Promise resolving to a boolean indicating success or failure
 */
async function saveProcessedData(
  estimateId: string,
  processedData: SegregatedConnectFileItems,
  opfsService: OPFSService
): Promise<boolean> {
  try {
    // Group child items by parentId
    const childItemsByParentId = groupChildItemsByParentId(processedData.childItems);

    // Save parent items first (uncompressed, fast)
    const itemsSaved = await opfsService.saveEstimateItems(estimateId, processedData.parentItems);
    if (!itemsSaved) {
      console.error('Failed to save parent items to OPFS');
    }

    // Save element groups in batches to avoid overwhelming OPFS I/O
    // (a single Promise.all with 1,500–8,000 concurrent writes causes contention)
    const ELEMENT_SAVE_BATCH_SIZE = 50;
    const parentIds = Object.keys(childItemsByParentId).filter(
      (parentId) => childItemsByParentId[parentId]?.length > 0
    );
    let allElementsSaved = true;

    for (let i = 0; i < parentIds.length; i += ELEMENT_SAVE_BATCH_SIZE) {
      const batch = parentIds.slice(i, i + ELEMENT_SAVE_BATCH_SIZE);
      const batchResults = await Promise.all(
        batch.map((parentId) =>
          opfsService.saveEstimateElementsForParent(estimateId, parentId, childItemsByParentId[parentId])
        )
      );
      if (batchResults.some((result) => result !== true)) {
        allElementsSaved = false;
      }
    }

    if (!allElementsSaved) {
      console.error('Failed to save all element groups to OPFS');
    }

    return itemsSaved && allElementsSaved;
  } catch (error) {
    console.error('Error saving processed data to OPFS:', error);
    return false;
  }
}

/**
 * Groups child items by their parentId
 *
 * @param childItems Array of child items to group
 * @returns Record mapping parentId to arrays of child items
 */
function groupChildItemsByParentId(childItems: ConnectFileItem[]): Record<string, ConnectFileItem[]> {
  const groupedItems: Record<string, ConnectFileItem[]> = {};
  for (const item of childItems) {
    // Skip items without a parentId
    if (!item.parentId) continue;
    // Initialize array for this parentId if it doesn't exist
    if (!groupedItems[item.parentId]) {
      groupedItems[item.parentId] = [];
    }
    // Add the item to its parent's group
    groupedItems[item.parentId].push(item);
  }
  return groupedItems;
}

/**
 * Downloads model files and fetches supporting data directly in the worker thread,
 * performs the reprocessing check, processes data in-memory, and saves results to OPFS.
 * Eliminates all main-thread I/O — the main thread only passes lightweight credentials.
 *
 * Flow:
 * 1. Fetch supporting data (psetDefs, changesets, manualTakeoff) from APIs using credentials
 * 2. Load existing metadata from OPFS for reprocessing check
 * 3. Compute checksums → skip if nothing changed
 * 4. Load cached model data from OPFS (or download if missing)
 * 5. Process everything in-memory
 * 6. Save results (items.json, elements/) + data.json cache + metadata.json to OPFS
 *
 * @param request The request containing credentials, model metadata, and processing config
 * @param opfsService The OPFS service to use for file access
 * @returns Promise resolving to a boolean indicating success or failure
 */
async function downloadAndProcessConnectFiles(
  request: DownloadAndProcessConnectFileDataRequest,
  opfsService: OPFSService
): Promise<boolean> {
  try {
    const totalStart = performance.now();
    const { modelsList, isMetricJob, estimateId, estimateIndustry, baseUrl, accessToken } = request;
    const hasModels = modelsList?.length > 0;

    // Build connect file versions for API calls and OPFS lookups
    const connectFileVersions: ConnectFileVersion[] = hasModels
      ? modelsList.map((model) => ({
          connectFileId: model.activeVersion.connectFileId,
          versionId: model.activeVersion.connectVersionId,
        }))
      : [];

    // Step 1: Fetch supporting data from APIs + load metadata from OPFS — all in parallel
    const authHeaders = { Authorization: `Bearer ${accessToken}` };
    const fetchStart = performance.now();

    const [psetDefinitions, changeSetDetails, manualTakeoffData, existingMetadata] = await Promise.all([
      hasModels ? fetchJson<ConnectFilePsetDefinition[]>(buildPsetDefinitionsUrl(baseUrl, connectFileVersions), authHeaders) : Promise.resolve([]),
      hasModels ? fetchJson<ChangeSetDetails[]>(`${baseUrl}/Changeset/${estimateId}`, authHeaders) : Promise.resolve([]),
      fetchJson<ConnectFileItem[]>(`${baseUrl}/ManualTakeoff/${estimateId}`, authHeaders),
      opfsService.loadProcessingMetadata(estimateId),
    ]);

    console.log(`[Worker Timing] Step 1 — API fetch + metadata load: ${((performance.now() - fetchStart) / 1000).toFixed(2)}s`);

    // Step 2: Compute checksums and check if reprocessing is needed
    const checksumStart = performance.now();
    const currentChecksums = await calculateDataChecksumsInWorker(
      { psetDefinitions, changeSetDetails, manualTakeoffData },
      modelsList
    );

    const needsReprocessing = shouldReprocessInWorker(existingMetadata, currentChecksums);
    console.log(`[Worker Timing] Step 2 — Checksum computation: ${((performance.now() - checksumStart) / 1000).toFixed(2)}s (needsReprocessing=${needsReprocessing})`);

    if (!needsReprocessing) {
      console.log(`[Worker Timing] Total (skipped): ${((performance.now() - totalStart) / 1000).toFixed(2)}s`);
      return true; // Fast path — nothing changed
    }

    // Step 3: Get model data — check OPFS cache first, download missing models
    const modelLoadStart = performance.now();
    const connectFilesData: Record<string, ConnectFileItem[]> = {};
    const pendingCacheSaves: { connectFileId: string; connectVersionId: string; rawJsonString: string }[] = [];

    await Promise.all(
      modelsList.map(async (model) => {
        const { connectFileId, connectVersionId, fileDownloadUrl } = model.activeVersion;
        const modelTimingStart = performance.now();

        // Try OPFS cache first (loadConnectFileData throws when the file doesn't exist)
        try {
          const cacheReadStart = performance.now();
          const cachedData = await opfsService.loadConnectFileData(connectFileId, connectVersionId);
          if (cachedData && cachedData.length > 0) {
            connectFilesData[connectVersionId] = cachedData;
            console.log(`[Worker Timing] Step 3 — Model ${connectFileId}: OPFS cache hit, read: ${((performance.now() - cacheReadStart) / 1000).toFixed(2)}s`);
            return;
          }
        } catch {
          // Cache miss — fall through to download
        }

        // Cache miss — download from Trimble File Service
        if (!fileDownloadUrl) {
          console.error(`No download URL for model ${connectFileId}`);
          connectFilesData[connectVersionId] = [];
          return;
        }

        try {
          const fetchStart = performance.now();
          const response = await fetch(fileDownloadUrl);
          if (!response.ok) {
            throw new Error(`HTTP ${response.status} downloading ${connectFileId}`);
          }
          const fetchDuration = (performance.now() - fetchStart) / 1000;

          let modelData: ConnectFileItem[];
          const contentType = response.headers.get('content-type') || '';
          const isGzipped = contentType.includes('gzip') || fileDownloadUrl.endsWith('.gz');

          const decompressStart = performance.now();
          if (isGzipped && response.body) {
            const decompressedStream = response.body.pipeThrough(new DecompressionStream('gzip'));
            modelData = await new Response(decompressedStream).json();
          } else {
            modelData = await response.json();
          }
          const decompressDuration = (performance.now() - decompressStart) / 1000;

          connectFilesData[connectVersionId] = modelData;

          // Eagerly serialize raw data before processing can mutate the objects in place.
          // Without this, the fire-and-forget save would serialize mutated objects
          // (with PropertyDetail wrappers, renamed keys, etc.), producing much larger JSON.
          const rawJsonString = JSON.stringify(modelData);

          console.log(`[Worker Timing] Step 3 — Model ${connectFileId}: fetch: ${fetchDuration.toFixed(2)}s, decompress+parse: ${decompressDuration.toFixed(2)}s, total: ${((performance.now() - modelTimingStart) / 1000).toFixed(2)}s`);

          // Defer cache save to after Step 5+6 to avoid OPFS write contention.
          // Cache saves competing with result saves inflated Step 5+6 by 35–61% for large models.
          pendingCacheSaves.push({ connectFileId, connectVersionId, rawJsonString });
        } catch (error) {
          console.error(`Failed to download model ${connectFileId}:`, error);
          connectFilesData[connectVersionId] = [];
        }
      })
    );

    console.log(`[Worker Timing] Step 3 — Model data load/download (${modelsList.length} models): ${((performance.now() - modelLoadStart) / 1000).toFixed(2)}s`);

    // Step 4: Process everything in-memory
    const processingStart = performance.now();
    const dataProcessingRequest: ConnectFileDataProcessingRequest = {
      modelsList,
      isMetricJob,
      estimateId,
      estimateIndustry,
      connectFilesData,
      psetDefinitions,
      changeSetDetails,
      manualTakeoffData,
    };

    const processedData = processConnectFileDataForModels(dataProcessingRequest);
    console.log(`[Worker Timing] Step 4 — Processing: ${((performance.now() - processingStart) / 1000).toFixed(2)}s`);

    // Step 5: Save results to OPFS
    const saveStart = performance.now();
    const saveSuccess = await saveProcessedData(estimateId, processedData, opfsService);
    if (!saveSuccess) {
      return false;
    }

    // Step 6: Save metadata for future reprocessing checks
    const newMetadata: ProcessingMetadata = {
      lastProcessedTimestamp: Date.now(),
      changeSetChecksum: currentChecksums.changeSetChecksum,
      manualTakeoffChecksum: currentChecksums.manualTakeoffChecksum,
      modelChecksums: currentChecksums.modelChecksums,
    };
    await opfsService.saveProcessingMetadata(estimateId, newMetadata);
    console.log(`[Worker Timing] Step 5+6 — OPFS save (results + metadata): ${((performance.now() - saveStart) / 1000).toFixed(2)}s`);
    console.log(`[Worker Timing] Total: ${((performance.now() - totalStart) / 1000).toFixed(2)}s`);

    // Step 7: Fire-and-forget deferred cache saves — runs after results are saved
    // to avoid OPFS write contention between cache saves and result saves.
    for (const { connectFileId, connectVersionId, rawJsonString } of pendingCacheSaves) {
      const cacheSaveStart = performance.now();
      opfsService.savePreSerializedConnectFileData(connectFileId, connectVersionId, rawJsonString).then(() => {
        console.log(`[Worker Timing] Step 7 — Model ${connectFileId}: OPFS cache save: ${((performance.now() - cacheSaveStart) / 1000).toFixed(2)}s`);
      }).catch((err) =>
        console.warn(`Background cache save failed for ${connectFileId}:`, err)
      );
    }

    return true;
  } catch (error) {
    console.error('Error in downloadAndProcessConnectFiles:', error);
    return false;
  }
}

/**
 * Fetch JSON from a URL with the provided headers. Returns empty array on failure.
 */
async function fetchJson<T>(url: string, headers: Record<string, string>): Promise<T> {
  try {
    const response = await fetch(url, { headers });
    if (!response.ok) {
      console.error(`API call failed: ${response.status} ${url}`);
      return [] as unknown as T;
    }
    return await response.json();
  } catch (error) {
    console.error(`Failed to fetch ${url}:`, error);
    return [] as unknown as T;
  }
}

/**
 * Build the PSet definitions API URL with query parameters
 */
function buildPsetDefinitionsUrl(baseUrl: string, connectFileVersions: ConnectFileVersion[]): string {
  const params = new URLSearchParams();
  for (const { connectFileId, versionId } of connectFileVersions) {
    params.append('connectFileIds', connectFileId);
    params.append('versionIds', versionId ?? '');
  }
  return `${baseUrl}/connect3DModel/Properties?${params.toString()}`;
}

/**
 * Calculate data checksums in the worker using shared checksum utilities
 */
async function calculateDataChecksumsInWorker(
  freshData: { psetDefinitions: ConnectFilePsetDefinition[]; changeSetDetails: ChangeSetDetails[]; manualTakeoffData: ConnectFileItem[] },
  modelsList: Model3D[]
): Promise<DataChecksums> {
  const [changeSetChecksum, manualTakeoffChecksum] = await Promise.all([
    generateChecksum(freshData.changeSetDetails),
    generateChecksum(freshData.manualTakeoffData),
  ]);

  const modelConfigMap: Record<string, unknown> = {};
  for (const model of modelsList) {
    modelConfigMap[model.id] = {
      connectFileId: model.activeVersion.connectFileId,
      connectVersionId: model.activeVersion.connectVersionId,
      groupingDefinition: model.groupingDefinition,
      selectedItemTypes: model.selectedItemTypes,
    };
  }
  const modelChecksums = await generateModelChecksums(modelConfigMap);

  return { changeSetChecksum, manualTakeoffChecksum, modelChecksums };
}

/**
 * Determine if reprocessing is needed by comparing existing metadata with current checksums
 */
function shouldReprocessInWorker(existingMetadata: ProcessingMetadata | null, currentChecksums: DataChecksums): boolean {
  if (!existingMetadata) {
    return true;
  }
  return (
    existingMetadata.changeSetChecksum !== currentChecksums.changeSetChecksum ||
    existingMetadata.manualTakeoffChecksum !== currentChecksums.manualTakeoffChecksum ||
    !areChecksumsEqual(existingMetadata.modelChecksums, currentChecksums.modelChecksums)
  );
}
