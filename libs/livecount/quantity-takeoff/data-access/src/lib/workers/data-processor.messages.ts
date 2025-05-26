import { ConnectFileItem } from "../models/connect-file-data.interface";
import { Model3D } from "@hcworkspace/livecount/models/model";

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
  modelsList: Model3D[]; // Replace metadataMap with the full models list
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