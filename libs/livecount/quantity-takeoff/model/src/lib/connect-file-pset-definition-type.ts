import { PropertyType } from "@hcworkspace/livecount/models/model";

export interface PsetDefinition {
  propertyName: string;
  pSetName: string;
  propertyType: PropertyType;
  id?: string;
  /**
   * Activated date of the property set definition.
   * Note: API returns DateTime, but TypeScript serialization converts it to a string.
   * On the client side, we use `new Date()` to convert and store created dates.
   * This field supports both Date and string types to handle the combination of 
   * serialized API responses (string) and client-side Date conversions.
   */
  activatedDate?: Date | string;
}

export interface ConnectFilePsetDefinition {
  connectFileId: string;
  connectVersionId: string | null; // Optional for legacy models
  pSetDefinitions: PsetDefinition[];
}
