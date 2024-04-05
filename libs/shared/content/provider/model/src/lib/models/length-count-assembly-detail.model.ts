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
  items?: LengthCountAssemblyComponent[]; // New Workbench Endpoint - remove components
  path?: string;
  downloadUrl?: string;
}
