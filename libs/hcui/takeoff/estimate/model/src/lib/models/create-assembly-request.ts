import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { NewAssemblyComponent } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { WbsMetadata } from '@hcworkspace/hcui/wbs/model';

export interface CreateAssemblyRequest {
  estimateId: string;
  header: NewAssemblyHeader;
  components: NewAssemblyComponent[];
}

export interface NewAssemblyHeader {
  annotationGroupId?: string;
  assemblyCategory?: AssemblyCategory;
  assemblyType?: AssemblyType;
  assemblyCount: number;
  assemblyLength: number;
  catalog: string;
  description: string;
  drawingId?: string;
  id: string;
  itemId: string;
  workBreakdown1?: string;
  workBreakdown2?: string;
  workBreakdown3?: string;
  workBreakdown4?: string;
  workBreakdown5?: string;
  workBreakdown6?: string;
  wbsMetadata?: Record<string, WbsMetadata>;
}
