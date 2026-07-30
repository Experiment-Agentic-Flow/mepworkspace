import type { AssemblyResponse } from '@hcworkspace/shared/estimating/content/assembly-library/model';

export interface DesignationsResponse {
  designations: AssemblyResponse[];
  selectedListInUse: boolean;
}