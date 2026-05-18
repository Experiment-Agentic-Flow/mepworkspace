import { AssemblyCategory, AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyComponentDefinition } from './assembly-component-definition.model';

/**
 * Definition of an assembly as returned by the ELI (Estimate Line Item) service.
 *
 * This model represents the payload shape returned from the remote ELI API
 * when fetching an assembly definition. It contains header and the list of component definitions that make up the assembly.
 *
 * Remark: Do not extend this type with UI-specific concerns (for example transient flags, view-state fields).
 */
export type AssemblyDefinition = {
  assemblyType: AssemblyType;
  assemblyCategory: AssemblyCategory;
  catalog: string;
  itemId: string;
  itemDescription: string;
  measureType: ItemMeasureType;
  components: AssemblyComponentDefinition[];
};
