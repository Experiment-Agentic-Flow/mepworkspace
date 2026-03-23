import { Model3DIdentifier, PropertyDetail } from '@hcworkspace/livecount/quantity-takeoff/model';

export interface ConnectFileItem {
  id: string | null;
  parentId?: string;
  itemDescription?: string;
  itemType?: string;
  ifcClassName?: string;
  referenceId?: string; // connectFileId
  jobModelId?: string; // modelId
  consolidatedDrawingIds?: string[]; // aggregated source file ID for parent rows
  origin: string;
  count?: PropertyDetail;
  estimateId?: string;
  model3DItemIdIndex?: Model3DIdentifier;
  [key: string]: any; // To allow for additional dynamic properties
}
