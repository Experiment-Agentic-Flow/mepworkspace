import { ConnectFileItem } from '../models/connect-file-data.interface';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { ConnectFilePsetDefinition, PropertyDetail, PsetDefinition } from '@hcworkspace/livecount/quantity-takeoff/model';
import { ChangeSetDetails } from './change-set-details';

export enum DataProcessorMessageType {
  // Core Operations
  Init = 'Init',
  ProcessConnectFileData = 'ProcessConnectFileData',
  GroupItems = 'GroupItems',
  ProjectFields = 'ProjectFields', // For field projection
  RecomputeItemProperties = 'RecomputeItemProperties', // For recomputing item properties from elements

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
  groupingDefinition: Array<keyof ConnectFileItem>; // Fields to group model items by
  selectedItemTypes: string[]; // Item types to include in the model processing
}

/**
 * Map of model processing configurations by model ID
 */
export type ModelProcessingConfigMap = Record<string, ModelProcessingConfig>;

// Request Payloads
export interface ProcessConnectFileDataRequest {
  connectFilesData: ConnectFileDataMap;
  modelsList: Model3D[]; // Replace metadataMap with the full models list
  isMetricJob: boolean;
  psetDefinitionsForConnectFileIds: ConnectFilePsetDefinition[];
  changeSetDetails: ChangeSetDetails[]; // Array of change set details to process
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
  items: ConnectFileItem[]; // The elements to recompute item properties from
}

// Recompute Item Properties Response
export interface RecomputeItemPropertiesResponse {
  recomputedValues: RecomputedPropertyValues; // The simplified recomputed property values
}

// Response Payloads
export interface ProcessConnectFileDataResponse {
  parentItems: ConnectFileItem[];
  childItems: ConnectFileItem[];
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

/**
 * Represents aggregated property details from multiple ConnectFileItems
 * All properties (including count) are handled uniformly in the aggregatedProperties map
 */
export interface AggregatedPropertyDetails {
  aggregatedProperties: { [key: string]: PropertyDetail };
}

/**
 * Represents the result of recomputing item properties from a collection of elements
 * Contains simplified aggregated values without full PropertyDetail objects
 * All properties (including count) are handled uniformly in the propertyValues map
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
  isMetricJob: boolean;
  psetDefinitions: PsetDefinition[];
  changeSetDetails: ChangeSetDetails[];
}
