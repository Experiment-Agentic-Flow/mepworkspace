import { PropertyType } from "@hcworkspace/livecount/models/model";

export interface PsetDefinition {
  propertyName: string;
  pSetName: string;
  propertyType: PropertyType;
  id?: string;
}

export interface ConnectFilePsetDefinition {
  connectFileId: string;
  pSetDefinitions: PsetDefinition[];
}
