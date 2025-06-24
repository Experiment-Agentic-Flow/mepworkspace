import { Model3DIdentifier, QuantityValue } from "@hcworkspace/livecount/quantity-takeoff/model";

export interface ConnectFileItem {
  id: string | null;
  parentId?: string;
  itemDescription?: string;
  itemType: string;
  referenceId?: string; // connectFileId
  jobModelId?: string; // modelId
  origin: string;
  count?: QuantityValue;
  estimateId?: string;
  model3DItemIdIndex?: Model3DIdentifier;
  [key: string]: any; // To allow for additional dynamic properties
}