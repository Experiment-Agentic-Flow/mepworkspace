import { WbsFieldUpdate } from "@hcworkspace/hcui/wbs/model";
import { ComponentDefinition } from "./component";


export interface AssemblyHeaderUpdate {
  description?: string;
  count?: number;
  length?: number;
  wbsUpdates?: Record<number, WbsFieldUpdate>;
}

export interface AssemblyComponentUpdate {
  id: string;
  calculationBaseType?: string;
  itemFrequency?: number;
  itemQuantity?: number;
}

export interface NewAssemblyComponent extends ComponentDefinition {
  id?: string;
  catalog: string;
  itemFrequency: number;
  itemQuantity: number;
}

export interface UpdateAssemblyLineItemRequest {
  lineItemId: string;
  estimateId: string;

  /**
   * Header updates
   */
  header?: AssemblyHeaderUpdate

  /** 
   * Components to be created
   */
  newComponents: NewAssemblyComponent[];

  /**
   * Components to be updated
   */
  updatedComponents: AssemblyComponentUpdate[];

  /**
   * Components to be deleted
   */
  deletedComponentIds: string[];
}
