import { DiscoveryAssemblyComponent } from "./assembly-component.model";

export interface DiscoveryAssemblyDetail {
  assemblyId: string;
  name: string;
  components: DiscoveryAssemblyComponent[];
}
