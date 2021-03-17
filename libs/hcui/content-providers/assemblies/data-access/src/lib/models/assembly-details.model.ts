import { AssemblyComponent } from "./assembly-component.model";

export interface AssemblyDetails {
  id: string;
  assemblyName: string;
  components: AssemblyComponent[];
}
