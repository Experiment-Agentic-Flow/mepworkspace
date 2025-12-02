import { ComponentDefinition } from "./component";


export interface AssemblyHeaderUpdate {
  description?: string;
  count?: number;
  length?: number;
  workBreakdown1?: string;
  workBreakdown2?: string;
  workBreakdown3?: string;
  workBreakdown4?: string;
  workBreakdown5?: string;
  workBreakdown6?: string;
  wbsMetadata?: Map<string, any>;
}

export interface AssemblyComponentUpdate {
  id: string;
  calculationBaseType?: string;
  itemFrequency?: number;
  itemQuantity?: number;
}

export interface NewAssemblyComponent extends ComponentDefinition{
  id?: string;
  catalog: string;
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
