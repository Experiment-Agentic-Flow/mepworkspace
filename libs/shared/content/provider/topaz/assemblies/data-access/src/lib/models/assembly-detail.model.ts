import { AssemblyComponent } from "./assembly-component.model";

export interface AssemblyDetail {
  assemblyId: string;
  name: string;
  components: AssemblyComponent[];
}
