import { AssemblyType, Catalog } from '@hcworkspace/data-models/estimate-models';
import { NewAssemblyComponent } from '@hcworkspace/hcui/takeoff/assemblies/model';

export interface ReplaceAssemblyRequest {
  estimateId: string;
  body: ReplaceAssemblyBody;
}

export interface ReplaceAssemblyBody {
  lineItemId: string;
  replaceAll: boolean;
  replacementAssembly: ReplacementAssembly;
}

export interface ReplacementAssembly {
  description: string;
  itemId: string;
  catalog: Catalog;
  assemblyType: AssemblyType;
  components: NewAssemblyComponent[];
}
