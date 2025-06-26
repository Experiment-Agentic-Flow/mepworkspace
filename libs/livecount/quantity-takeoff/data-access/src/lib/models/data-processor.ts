import { ConnectFileItem } from '../models/connect-file-data.interface';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { DEFAULT_CONNECT_FILE_ITEM_FIELDS } from '../constants/constants';

export enum DataProcessorMessageType {
  // Core Operations
  Init = 'Init',
  ProcessConnectFileData = 'ProcessConnectFileData',
  GroupItems = 'GroupItems',
  ProjectFields = 'ProjectFields', // New message type for field projection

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
