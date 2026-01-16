import { NewAssemblyComponent } from "@hcworkspace/hcui/takeoff/assemblies/model";

export interface ReplaceAssemblyRequest {
  estimateId: string;

  estimateLineItemId: string; //only to replace the original assembly
  
  newDescription: string; //the new description of the assembly from the replacing assembly

  newItemId: string; //the new item line item id created from the replacing assembly

  catalog: string; //from the replacing assembly

  replaceAll: boolean;

  components: NewAssemblyComponent[]; // create a new model that is the same with AssemblyReplaceComponent from the ELI Service 
  
}