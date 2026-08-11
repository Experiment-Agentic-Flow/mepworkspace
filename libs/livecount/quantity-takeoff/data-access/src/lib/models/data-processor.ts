import { ConnectFileItem } from '../models/connect-file-data.interface';
import { Model3D } from '@hcworkspace/livecount/models/model';
import {
  ConnectFilePsetDefinition,
  ElementCustomPropertyValues,
  MergedPropertySourceDetail,
  MergePropertiesDetail,
  IMergedTakeoffItem,
  PropertyDetail,
  PsetDefinition,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { ChangeSetDetails } from './change-set-details';

export enum DataProcessorMessageType {
  // Core Operations
  Init = 'Init',
  DownloadAndProcessConnectFileData = 'DownloadAndProcessConnectFileData',
  GroupItems = 'GroupItems',
  ProjectFields = 'ProjectFields', // For field projection
  RecomputeItemProperties = 'RecomputeItemProperties', // For recomputing item properties from elements
  ApplyMergePropertyToExistingItems = 'ApplyMergePropertyToExistingItems', // Worker loads, computes, and persists a merge property across every existing item/element itself
  CheckMergePropertyConflicts = 'CheckMergePropertyConflicts', // Worker loads every item/element itself and checks whether candidate merge source properties conflict on any of them

  AssembleMergedItem = 'AssembleMergedItem', // Worker assembles a merged takeoff item's header + renumbered children from its claimed elements
  // Response Types
  Error = 'Error',
  Success = 'Success',
}

/**
 * A map of connect file data collections indexed by connect file ID
 */
export type ConnectFileDataMap = Record<string, ConnectFileItem[]>;

/**
 * Basic message interface
 */
export interface DataProcessorMessage {
  type: DataProcessorMessageType;
  payload?: any; // Keep as any to avoid type errors with generic message handlers
  requestId?: string; // For tracking requests
}

/**
 * Configuration for model processing
 */
export interface ModelProcessingConfig {
  connectFileId: string;
  activeVersionId: string;
  groupingDefinition: Array<keyof ConnectFileItem>; // Fields to group model items by
  selectedItemTypes: string[]; // Item types to include in the model processing
}

/**
 * Map of model processing configurations by model ID
 */
export type ModelProcessingConfigMap = Record<string, ModelProcessingConfig>;

/**
 * Request payload sent to the data-processor worker to download and process Connect file data.
 * The worker fetches everything it needs using the supplied credentials — 3D model files (from
 * TFS, cached in OPFS when available), supporting API data (PSet/custom property definitions,
 * change sets), and custom property values — then processes and segregates the results in-memory.
 */
export interface DownloadAndProcessConnectFileDataRequest {
  modelsList: Model3D[]; // Model metadata with download URLs, grouping config, and version info
  estimateId: string; // Current estimate ID for OPFS access
  estimateIndustry: string | undefined; // Industry of the estimate
  isMetricJob: boolean; // Whether the job uses metric units
  customPropertyDefinitions: PsetDefinition[]; // Custom property definitions loaded from NgRx state
  customPropertiesData: ElementCustomPropertyValues[]; // Custom property values loaded on the main thread
  baseUrl: string; // QTO service base URL for API calls (e.g. https://host/quantitytakeoff)
  accessToken: string; // Bearer token for authenticated API calls
  mergeProperties: MergePropertiesDetail[]; // Merge property definitions loaded from NgRx state
}

// Project Fields Request
export interface ProjectFieldsRequest {
  items: ConnectFileItem[];
  projectFields: (keyof ConnectFileItem)[]; // Fields to include in the result
}

// Project Fields Response
export interface ProjectFieldsResponse {
  items: ConnectFileItem[];
}

// Recompute Item Properties Request
export interface RecomputeItemPropertiesRequest {
  elements: ConnectFileItem[]; // The elements to recompute item properties from
}

// Recompute Item Properties Response
export interface RecomputeItemPropertiesResponse {
  recomputedValues: RecomputedPropertyValues; // The simplified recomputed property values
}

// Apply Merge Property To Existing Items Request
// The worker loads every item and element itself (via its own OPFSService instance), computes the
// merge property's values, and persists the results back to OPFS — nothing but this small request
// and a boolean response ever crosses the postMessage boundary, regardless of estimate size.
export interface ApplyMergePropertyToExistingItemsRequest {
  estimateId: string; // Estimate to load items/elements from and persist results back to
  mergeProperty: MergePropertiesDetail; // The newly saved merge property definition to apply
}

// Apply Merge Property To Existing Items Response
export interface ApplyMergePropertyToExistingItemsResponse {
  success: boolean; // Whether the update succeeded
}

// Check Merge Property Conflicts Request
// The worker loads every item and element itself (via its own OPFSService instance) and scans them
// for a conflict, so only this small request and a boolean response cross the postMessage boundary.
export interface CheckMergePropertyConflictsRequest {
  estimateId: string; // Estimate to load items/elements from
  sources: MergedPropertySourceDetail[]; // Candidate merge source properties being checked (not yet saved)
}

// Check Merge Property Conflicts Response
export interface CheckMergePropertyConflictsResponse {
  hasConflict: boolean; // True if any element has present values on more than one of the given sources
}

// Assemble Merged Item Request
// Assembles a merged takeoff item's header row and re-parented child elements from its claimed
// elements. Shared by the worker's reprocess path and the merge effect's surgical OPFS patch.
export interface AssembleMergedItemRequest {
  record: IMergedTakeoffItem; // The persisted merged takeoff item (owns id, description, itemType, snapshot)
  claimedChildren: ConnectFileItem[]; // The claimed 3D elements (worker-prefixed IDs, jobModelId stamped)
  renamedChildIds: string[]; // Worker-prefixed child IDs carrying a manual `itemDescription` changeset
}

// Assemble Merged Item Response
export interface AssembleMergedItemResponse {
  header: ConnectFileItem; // The merged header record
  children: ConnectFileItem[]; // The renumbered child elements re-parented under the merged item
}

// Response Payloads
export interface ProcessConnectFileDataResponse {
  success: boolean; // Whether the operation succeeded
  errorMessage?: string; // Optional error message if operation failed
}

export interface InitResponse {
  initialized: boolean;
}

export interface ErrorResponse {
  message: string;
  operation: DataProcessorMessageType;
}

/**
 * Represents the structure of processed connect file data
 * with items segregated into parent and child collections
 */
export interface SegregatedConnectFileItems {
  parentItems: ConnectFileItem[];
  childItems: ConnectFileItem[];
}

export interface AggregatedPropertyDetails {
  aggregatedProperties: { [key: string]: PropertyDetail };
}

/**
 * Represents the result of recomputing item properties from a collection of elements
 * Contains simplified aggregated values without full PropertyDetail objects
 */
export interface RecomputedPropertyValues {
  propertyValues: { [key: string]: string | number };
}

export interface PropertyValuesMap {
  [key: string]: PropertyDetail[];
}

export interface ConnectFileProcessingRequest {
  Items: ConnectFileItem[];
  groupBy: Array<keyof ConnectFileItem>;
  modelId: string;
  estimateId: string;
  isMetricJob: boolean;
  psetDefinitions: PsetDefinition[];
  changeSetDetails: ChangeSetDetails[];
  customPropertiesData: ElementCustomPropertyValues[];
  customPropertyDefinitions: PsetDefinition[];
  mergeProperties: MergePropertiesDetail[];
}

/**
 * Cross-model context threaded through per-model aggregation so that 3D elements claimed by a
 * merged takeoff item are diverted out of their natural model group and collected into a shared
 * bucket. Because a merged item can span multiple models, the buckets accumulate across every
 * per-model `convertAndAggregateItemsByGroup` call and are assembled once all models are processed.
 */
export interface MergedItemClaimContext {
  /** Key `${jobModelId}::${rawElementId}` → id of the merged item that claims the element. */
  claimMap: Map<string, string>;
  /** mergedItemId → claimed child elements collected across all models. */
  buckets: Map<string, ConnectFileItem[]>;
}

/**
 * Interface specifically for data processing in the worker.
 * Contains only the data fields needed for the actual processing,
 * excluding metadata like IDs that aren't used in the processing logic.
 */
export interface ConnectFileDataProcessingRequest {
  modelsList: Model3D[]; // Model metadata with grouping configuration
  isMetricJob: boolean; // Whether the job uses metric units
  estimateId: string; // Estimate ID for the processing request
  estimateIndustry: string | undefined; // Industry of the estimate
  connectFilesData: Record<string, ConnectFileItem[]>; // Connect files data mapped by versionId (unique)
  psetDefinitions: ConnectFilePsetDefinition[]; // PSet definitions keyed by versionId
  changeSetDetails: ChangeSetDetails[]; // Change set details for the estimate
  manualTakeoffData: ConnectFileItem[]; // Manual takeoff data for the estimate
  customPropertiesData: ElementCustomPropertyValues[]; // Custom properties values for elements
  customPropertyDefinitions: PsetDefinition[]; // Custom property definitions for type info
  mergeProperties: MergePropertiesDetail[]; // Merge property definitions for type/source resolution
  mergedItems: IMergedTakeoffItem[]; // Merged takeoff item records whose claimed 3D elements survive reprocessing
}
