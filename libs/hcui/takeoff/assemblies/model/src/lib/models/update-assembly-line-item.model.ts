import { WbsFieldUpdate } from "@hcworkspace/hcui/wbs/model";
import { ComponentDefinition } from "./component";


export interface AssemblyHeaderUpdate {
  description?: string;
  count?: number;
  length?: number;
  wbsUpdates?: Record<number, WbsFieldUpdate>;
}

export interface AssemblyComponentUpdate {
  lineItemId: string;
  calculationBaseType?: string;
  itemFrequency?: number;
  itemQuantity?: number;
}

export interface NewAssemblyComponent extends ComponentDefinition {
  id?: string;
  catalog: string;
  calculationBaseType: string;
  itemFrequency: number;
  itemQuantity: number;
}

export interface UpdateAssemblyLineItemRequest {
  lineItemId: string;
  estimateId: string;
  headerUpdate?: AssemblyHeaderUpdate
  newComponents: NewAssemblyComponent[];
  componentUpdates: AssemblyComponentUpdate[];
  deletedComponentIds: string[];
}
