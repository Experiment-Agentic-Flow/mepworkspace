import { AssemblyComponent } from './assembly-component.model';

export interface AssemblyDetail {
  assemblyId: string;
  name: string;
  assemblyType?: string;
  group?: string;
  subgroup?: string;
  continent?: string;
  tradeDiscipline?: string;
  components: AssemblyComponent[];
}
