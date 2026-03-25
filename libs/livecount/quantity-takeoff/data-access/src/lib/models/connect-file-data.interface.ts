import { Model3DIdentifier, PropertyDetail } from '@hcworkspace/livecount/quantity-takeoff/model';

export interface ConnectFileItem {
  id: string | null;
  parentId?: string;
  itemDescription?: string;
  itemType?: string;
  ifcClassName?: string;
  referenceId?: string; // connectFileId
  jobModelId?: string; // modelId
  sourceFileId?: string; // consolidated source file ID for parent rows only.
  origin: string;
  count?: PropertyDetail;
  estimateId?: string;
  model3DItemIdIndex?: Model3DIdentifier;
  [key: string]: any; // To allow for additional dynamic properties
}
