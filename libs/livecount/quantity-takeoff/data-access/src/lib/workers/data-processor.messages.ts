import { ConnectFileItem } from "../models/connect-file-data.interface";
import { Model3D } from "@hcworkspace/livecount/models/model";

export enum DataProcessorMessageType {
  // Core Operations
  Init = 'Init',
  ProcessConnectFileData = 'ProcessConnectFileData',
  GroupItems = 'GroupItems',
  ProjectFields = 'ProjectFields', // New message type for field projection
  
  // Response Types
  Error = 'Error',
  Success = 'Success'
}

// Basic message interface
export interface DataProcessorMessage {
  type: DataProcessorMessageType;
  payload?: any;
  requestId?: string; // For tracking requests
}

// Request Payloads
export interface ProcessConnectFileDataRequest {
  connectFilesData: Record<string, ConnectFileItem[]>;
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

// Default fields for projection - defined as a constant for reuse
export const DEFAULT_CONNECT_FILE_ITEM_FIELDS: (keyof ConnectFileItem)[] = [
  'id',
  'parentId',
  'itemDescription',
  'itemType',
  'referenceId',
  'jobModelId',
  'origin',
  'count',
  'estimateId',
  'model3DItemIdIndex'
];