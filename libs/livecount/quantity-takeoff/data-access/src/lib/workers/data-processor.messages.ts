import { ConnectFileItem } from "../models/connect-file-data.interface";

export enum DataProcessorMessageType {
  // Core Operations
  Init = 'Init',
  ProcessConnectFileData = 'ProcessConnectFileData',
  GroupItems = 'GroupItems',
  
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
  metadataMap: Record<string, { groupingDefinition: string[] }>;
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