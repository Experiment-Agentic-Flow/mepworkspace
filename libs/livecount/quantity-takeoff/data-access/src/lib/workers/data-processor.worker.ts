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
import {
  ConnectFilePsetDefinition,
  ConnectFileVersion,
  ElementCustomPropertyValues,
  PsetDefinition,
} from '@hcworkspace/livecount/quantity-takeoff/model';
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
  customPropertiesChecksum: string;
}

/**
 * Supporting data required for the reprocessing check and in-memory processing.
 */
interface SupportingData {
  psetDefinitions: ConnectFilePsetDefinition[];
  changeSetDetails: ChangeSetDetails[];
  manualTakeoffData: ConnectFileItem[];
  existingMetadata: ProcessingMetadata | null;
  customPropertiesData: ElementCustomPropertyValues[];
  customPropertyDefinitions: PsetDefinition[];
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
        sourceFileId: sourceId,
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
      request.psetDefinitions?.find((def) => def.connectVersionId === activeVersionId)?.pSetDefinitions || [];

    if (!items?.length) return;

    const filteredItems = connectFileProcessor.filterAndClassifyItemsByIfcClass(
      items,
      request.estimateIndustry,
      selectedItemTypes
    );

    // Release this model's raw parsed data now that filtering has extracted what's needed —
    // caps peak memory during multi-model processing instead of holding every model's full
    // parsed graph resident until all models have been processed.
    if (request.connectFilesData) {
      delete request.connectFilesData[activeVersionId];
    }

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
      customPropertiesData: request.customPropertiesData || [],
      customPropertyDefinitions: request.customPropertyDefinitions || [],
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
 * 1. Fetch supporting data (psetDefs, changesets, manualTakeoff) + existing metadata
 * 2. Compute checksums → skip if nothing changed
 * 3. Load cached model data from OPFS (or download if missing)
 * 4. Process everything in-memory
 * 5. Save results + metadata to OPFS
 * 6. Fire-and-forget cache saves for freshly downloaded models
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
    const { modelsList, isMetricJob, estimateId, estimateIndustry } = request;

    // Step 1: Fetch supporting data from APIs + load metadata from OPFS — all in parallel
    const {
      psetDefinitions,
      changeSetDetails,
      manualTakeoffData,
      existingMetadata,
      customPropertiesData,
      customPropertyDefinitions,
    } = await fetchSupportingData(request, opfsService);

    // Step 2: Skip reprocessing when nothing relevant has changed
    const currentChecksums = await calculateDataChecksums(
      { psetDefinitions, changeSetDetails, manualTakeoffData, customPropertiesData },
      modelsList
    );
    if (!shouldReprocessInWorker(existingMetadata, currentChecksums)) {
      return true; // Fast path — nothing changed
    }

    // Step 3: Get model data — OPFS cache first, downloading only the misses. Downloads run in
    // a small concurrency pool and cache their raw bytes to OPFS inline (via a teed stream) —
    // this bounds peak memory instead of parsing every model in parallel and holding every
    // parsed graph + a duplicate raw string resident at once.
    const connectFilesData = await loadOrDownloadModelData(modelsList, opfsService);

    // Step 4: Process everything in-memory. Each model's raw parsed data is released from
    // connectFilesData as soon as it's been filtered, capping peak memory for multi-model runs.
    const processedData = processConnectFileDataForModels({
      modelsList,
      isMetricJob,
      estimateId,
      estimateIndustry,
      connectFilesData,
      psetDefinitions,
      changeSetDetails,
      manualTakeoffData,
      customPropertiesData,
      customPropertyDefinitions,
    } as ConnectFileDataProcessingRequest);

    // Step 5: Persist results and reprocessing metadata
    const saved = await saveResultsAndMetadata(estimateId, processedData, currentChecksums, opfsService);
    if (!saved) {
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error in downloadAndProcessConnectFiles:', error);
    return false;
  }
}

/**
 * Fetches PSet definitions, changesets, and manual takeoff data from the APIs while
 * loading existing OPFS metadata — all in parallel. Model-scoped API calls are skipped
 * when the estimate has no models.
 *
 * @param request The request containing credentials and model metadata
 * @param opfsService The OPFS service used to load existing processing metadata
 * @returns The supporting data and existing metadata needed for the reprocessing check
 */
async function fetchSupportingData(
  request: DownloadAndProcessConnectFileDataRequest,
  opfsService: OPFSService
): Promise<SupportingData> {
  const { modelsList, estimateId, baseUrl, accessToken, customPropertyDefinitions, customPropertiesData } = request;
  const hasModels = modelsList?.length > 0;
  const authHeaders = { Authorization: `Bearer ${accessToken}` };

  // Custom property definitions and values are loaded on the main thread and passed in via
  // the request. The definitions provide type information during processing.

  const connectFileVersions: ConnectFileVersion[] = hasModels
    ? modelsList.map((model) => ({
        connectFileId: model.activeVersion.connectFileId,
        versionId: model.activeVersion.connectVersionId,
      }))
    : [];

  const [psetDefinitions, changeSetDetails, manualTakeoffData, existingMetadata] = await Promise.all([
    hasModels
      ? fetchJson<ConnectFilePsetDefinition[]>(buildPsetDefinitionsUrl(baseUrl, connectFileVersions), authHeaders)
      : Promise.resolve([]),
    hasModels ? fetchJson<ChangeSetDetails[]>(`${baseUrl}/Changeset/${estimateId}`, authHeaders) : Promise.resolve([]),
    fetchJson<ConnectFileItem[]>(`${baseUrl}/ManualTakeoff/${estimateId}`, authHeaders),
    opfsService.loadProcessingMetadata(estimateId),
  ]);

  return {
    psetDefinitions,
    changeSetDetails,
    manualTakeoffData,
    existingMetadata,
    customPropertiesData,
    customPropertyDefinitions,
  };
}

/**
 * Loads each model's data, preferring the OPFS cache and downloading only the misses.
 * Downloads are processed in a bounded concurrency pool rather than all-at-once — parsing a
 * model's full JSON response holds the decompressed text plus the parsed object graph in
 * memory simultaneously, and every model's parsed data stays resident until Step 4 consumes
 * it. Without a limit, a multi-model estimate can download and parse every model in parallel,
 * stacking that peak N-times over and exhausting the worker's memory (observed as a renderer
 * "Out of Memory" crash for 5-model runs).
 *
 * @param modelsList The models to load data for
 * @param opfsService The OPFS service used for cache reads/writes
 * @returns The model data keyed by version
 */
async function loadOrDownloadModelData(
  modelsList: Model3D[],
  opfsService: OPFSService
): Promise<Record<string, ConnectFileItem[]>> {
  const connectFilesData: Record<string, ConnectFileItem[]> = {};

  // Cap concurrent model downloads/parses to bound peak memory for multi-model estimates.
  const DOWNLOAD_CONCURRENCY_LIMIT = 3;

  for (let i = 0; i < modelsList.length; i += DOWNLOAD_CONCURRENCY_LIMIT) {
    const batch = modelsList.slice(i, i + DOWNLOAD_CONCURRENCY_LIMIT);
    await Promise.all(
      batch.map(async (model) => {
        const { connectFileId, connectVersionId, fileDownloadUrl } = model.activeVersion;

        const cachedData = await loadModelFromCache(connectFileId, connectVersionId, opfsService);
        if (cachedData) {
          connectFilesData[connectVersionId] = cachedData;
          return;
        }

        connectFilesData[connectVersionId] =
          (await downloadAndCacheModelFile(connectFileId, connectVersionId, fileDownloadUrl, opfsService)) ?? [];
      })
    );
  }

  return connectFilesData;
}

/**
 * Reads a model's data from the OPFS cache. `loadConnectFileData` throws when the file
 * doesn't exist, which is treated as a cache miss.
 *
 * @param connectFileId The connect file ID
 * @param connectVersionId The connect version ID
 * @param opfsService The OPFS service used for the cache read
 * @returns The cached items, or null on a cache miss / empty cache
 */
async function loadModelFromCache(
  connectFileId: string,
  connectVersionId: string,
  opfsService: OPFSService
): Promise<ConnectFileItem[] | null> {
  try {
    const cachedData = await opfsService.loadConnectFileData(connectFileId, connectVersionId);
    return cachedData?.length ? cachedData : null;
  } catch {
    return null; // Cache miss — fall through to download
  }
}

/**
 * Downloads a model from the Trimble File Service, tees the response body so the raw bytes
 * can be cached to OPFS on one branch while the other branch is decompressed/parsed for
 * processing — avoiding a second full in-memory JSON string of the payload (which previously
 * doubled peak memory per model via an eager `JSON.stringify` of the parsed result).
 *
 * @param connectFileId The connect file ID (used for logging and the OPFS cache path)
 * @param connectVersionId The connect version ID (used for the OPFS cache path)
 * @param fileDownloadUrl The download URL from the model's active version
 * @param opfsService The OPFS service used to persist the raw cache copy
 * @returns The parsed model data, or null on failure / missing URL
 */
async function downloadAndCacheModelFile(
  connectFileId: string,
  connectVersionId: string,
  fileDownloadUrl: string | undefined,
  opfsService: OPFSService
): Promise<ConnectFileItem[] | null> {
  if (!fileDownloadUrl) {
    console.error(`No download URL for model ${connectFileId}`);
    return null;
  }

  try {
    const response = await fetch(fileDownloadUrl);
    if (!response.ok || !response.body) {
      throw new Error(`HTTP ${response.status} downloading ${connectFileId}`);
    }

    const isGzipped = isGzipResponse(response, fileDownloadUrl);
    const [parseStream, cacheStream] = response.body.tee();

    const [modelData] = await Promise.all([
      parseModelStream(parseStream, isGzipped),
      opfsService.writeRawStreamToConnectFile(connectFileId, connectVersionId, cacheStream).then((saved) => {
        if (!saved) {
          console.warn(`Failed to cache model ${connectFileId} to OPFS`);
        }
      }),
    ]);

    return modelData;
  } catch (error) {
    console.error(`Failed to download model ${connectFileId}:`, error);
    return null;
  }
}

/**
 * Determines whether a download response is gzip-compressed, via content-type or URL extension.
 *
 * @param response The fetch response to inspect
 * @param fileDownloadUrl The download URL, used to detect a `.gz` extension
 */
function isGzipResponse(response: Response, fileDownloadUrl: string): boolean {
  const contentType = response.headers.get('content-type') || '';
  return contentType.includes('gzip') || fileDownloadUrl.endsWith('.gz');
}

/**
 * Parses one branch of a teed download stream, transparently decompressing gzip payloads.
 *
 * @param stream The raw byte stream to parse
 * @param isGzipped Whether the stream is gzip-compressed and needs decompression first
 * @returns The parsed connect file items
 */
async function parseModelStream(stream: ReadableStream, isGzipped: boolean): Promise<ConnectFileItem[]> {
  // Cast needed: current lib.dom.d.ts types DecompressionStream's `writable` as
  // WritableStream<BufferSource>, which TS's pipeThrough overload resolution rejects against
  // a ReadableStream<Uint8Array<...>> source (a known lib.dom typing inconsistency around the
  // generic Uint8Array<TArrayBuffer> introduced in TS 5.7+). Runtime behavior is unaffected.
  const decodedStream = isGzipped
    ? (stream as ReadableStream<Uint8Array>).pipeThrough(
        new DecompressionStream('gzip') as unknown as ReadableWritablePair<Uint8Array, Uint8Array>
      )
    : stream;
  return await new Response(decodedStream).json();
}

/**
 * Saves the processed results to OPFS and, on success, writes the metadata used for
 * future reprocessing checks.
 *
 * @param estimateId The estimate ID to save data for
 * @param processedData The processed, segregated connect file items
 * @param checksums The current data checksums to persist in metadata
 * @param opfsService The OPFS service used for writes
 * @returns True when both results and metadata were saved successfully
 */
async function saveResultsAndMetadata(
  estimateId: string,
  processedData: SegregatedConnectFileItems,
  checksums: DataChecksums,
  opfsService: OPFSService
): Promise<boolean> {
  const saveSuccess = await saveProcessedData(estimateId, processedData, opfsService);
  if (!saveSuccess) {
    return false;
  }

  const newMetadata: ProcessingMetadata = {
    lastProcessedTimestamp: Date.now(),
    changeSetChecksum: checksums.changeSetChecksum,
    manualTakeoffChecksum: checksums.manualTakeoffChecksum,
    modelChecksums: checksums.modelChecksums,
    customPropertiesChecksum: checksums.customPropertiesChecksum,
  };
  await opfsService.saveProcessingMetadata(estimateId, newMetadata);
  return true;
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
async function calculateDataChecksums(
  freshData: {
    psetDefinitions: ConnectFilePsetDefinition[];
    changeSetDetails: ChangeSetDetails[];
    manualTakeoffData: ConnectFileItem[];
    customPropertiesData: ElementCustomPropertyValues[];
  },
  modelsList: Model3D[]
): Promise<DataChecksums> {
  const [changeSetChecksum, manualTakeoffChecksum, customPropertiesChecksum] = await Promise.all([
    generateChecksum(freshData.changeSetDetails),
    generateChecksum(freshData.manualTakeoffData),
    generateChecksum(freshData.customPropertiesData),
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

  return { changeSetChecksum, manualTakeoffChecksum, customPropertiesChecksum, modelChecksums };
}

/**
 * Determine if reprocessing is needed by comparing existing metadata with current checksums
 */
function shouldReprocessInWorker(
  existingMetadata: ProcessingMetadata | null,
  currentChecksums: DataChecksums
): boolean {
  if (!existingMetadata) {
    return true;
  }
  return (
    existingMetadata.changeSetChecksum !== currentChecksums.changeSetChecksum ||
    existingMetadata.manualTakeoffChecksum !== currentChecksums.manualTakeoffChecksum ||
    existingMetadata.customPropertiesChecksum !== currentChecksums.customPropertiesChecksum ||
    !areChecksumsEqual(existingMetadata.modelChecksums, currentChecksums.modelChecksums)
  );
}
