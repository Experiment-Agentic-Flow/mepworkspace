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

  // TODO HON-27770 - Refactor data model to clarify what fields are actually available
  items?: LengthCountAssemblyComponent[];
  totalItems?: number;
  totalPages?: number;
}
