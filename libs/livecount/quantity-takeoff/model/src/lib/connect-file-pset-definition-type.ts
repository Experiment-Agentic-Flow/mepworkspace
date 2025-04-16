export interface PsetDefinition {
  propertyName: string;
  pSetName: string;
  propertyType: number;
}

export interface ConnectFilePsetDefinition {
  connectFileId: string;
  pSetDefinitions: PsetDefinition[];
}
