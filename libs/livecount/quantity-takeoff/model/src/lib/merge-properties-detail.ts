export enum MergePropertiesSourceType {
  Model3D = 0,
  CustomProperty = 1,
  /**
   * Source is a built-in default grid column (e.g. `count`) that doesn't belong to any
   * 3D model or custom property. Has no id, modelId, or propertySetName — only propName.
   */
  Default = 2,
}

export interface MergePropertiesSourceDetail {
  id?: string;
  modelId?: string;
  propertySetName?: string;
  propName: string;
  sourceType: MergePropertiesSourceType;
  order: number;
}

export interface MergePropertiesMetadata {
  createdDate?: Date | string;
  createdBy?: string;
  lastUpdatedDate?: Date | string;
  lastUpdatedBy?: string;
  customerId?: string;
}

export interface MergePropertiesDetail {
  id: string;
  jobId: string;
  name: string;
  isActive: boolean;
  dataType: string;
  /**
   * Client-supplied date this merged property was activated/created.
   * Note: API returns DateTime, but TypeScript serialization converts it to a string.
   * On the client side, we use `new Date()` to convert and store created dates.
   * This field supports both Date and string types to handle the combination of
   * serialized API responses (string) and client-side Date conversions.
   */
  activatedDate: Date | string;
  sources: MergePropertiesSourceDetail[];
  metadata?: MergePropertiesMetadata;
}
