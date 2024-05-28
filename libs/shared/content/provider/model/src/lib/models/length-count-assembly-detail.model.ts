import { LengthCountAssemblyComponent } from "./length-count-assembly-component.model";

export interface LengthCountAssemblyDetail {
  assemblyId: string;
  assemblyType?: string;
  continent?: string;
  group?: string;
  name: string;
  subgroup?: string;
  tradeDiscipline?: string;
  components?: LengthCountAssemblyComponent[];
  path?: string;
  downloadUrl?: string;

  // New Workbench Endpoint - remove components TODOSS
  items?: LengthCountAssemblyComponent[];
  totalItems?: number;
  totalPages?: number;
}
