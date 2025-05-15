import { ConnectFileItem } from "../models/connect-file-data.interface";

export enum FileSystemMessageType {
  // Core Operation
  Init = 'Init',
  
  // Connect File Operations
  LoadConnectFile = 'LoadConnectFile',
  LoadConnectFiles = 'LoadConnectFiles',
  SaveConnectFile = 'SaveConnectFile',
  ListConnectFiles = 'ListConnectFiles',
  DeleteConnectFile = 'DeleteConnectFile',
  ClearAllConnectFiles = 'ClearAllConnectFiles',
  ConnectFileExists = 'ConnectFileExists',
  
  // Estimate Operations
  SaveEstimateItems = 'SaveEstimateItems',
  SaveEstimateElements = 'SaveEstimateElements',
  LoadEstimateItems = 'LoadEstimateItems',
  LoadEstimateElements = 'LoadEstimateElements',
  ListEstimates = 'ListEstimates',
  DeleteEstimate = 'DeleteEstimate',
  
  // Processing Operations
  GroupConnectFileItems = 'GroupConnectFileItems',
  MergeConnectFiles = 'MergeConnectFiles',
  
  // Response Types
  ProcessingComplete = 'ProcessingComplete',
  Error = 'Error',
  Success = 'Success'
}

// Basic message interface
export interface FileSystemMessage {
  type: FileSystemMessageType;
  payload?: any;
  requestId?: string; // For tracking requests
}

// Request Payloads
export interface ConnectFileLoadRequest {
  connectFileId: string;
}

export interface ConnectFileExistsRequest {
  connectFileId: string;
}

export interface ConnectFilesLoadRequest {
  connectFileIds: string[];
}

export interface ConnectFileSaveRequest {
  connectFileId: string;
  connectFileData: ConnectFileItem[];
}

export interface ConnectFileDeleteRequest {
  connectFileId: string;
}

export interface ConnectFileGroupRequest {
  connectFileId: string;
  groupBy: string[]; // Fields to group by
}

export interface ModelsMergeRequest {
  modelIds: string[];
  destinationFile: string;
}

// Response Payloads
export interface ConnectFileLoadResponse {
  connectFileId: string;
  data: ConnectFileItem[];
}

export interface ConnectFilesLoadResponse {
  connectFilesData: Record<string, ConnectFileItem[]>;
}

export interface ConnectFileListResponse {
  connectFilesList: string[];
}

export interface ConnectFileDeleteResponse {
  connectFileId: string;
  deleted: boolean;
}

export interface ConnectFileExistsResponse {
  connectFileId: string;
  exists: boolean;
}

export interface ConnectFileSaveResponse {
  connectFileId: string;
  success: boolean;
}

export interface InitResponse {
  initialized: boolean;
}

export interface ModelLoadResponse {
  modelId: string;
  data: any;
}

export interface ModelListResponse {
  models: string[]; // List of model IDs
}

export interface ErrorResponse {
  message: string;
  operation: FileSystemMessageType;
  connectFileId?: string;
}

export interface GroupingResult {
  modelId: string;
  result: ConnectFileItem[];
}

export interface ProcessingSummary {
  processedModels: string[];
  totalItems: number;
  totalGroups: number;
  processingTimeMs: number;
}