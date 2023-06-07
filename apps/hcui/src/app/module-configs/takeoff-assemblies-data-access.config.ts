import { environment } from '../../environments/environment';
import { AssemblyTakeoffConfig } from '@hcworkspace/hcui/takeoff/assemblies/data-access';

export const assemblyTakeoffConfig: AssemblyTakeoffConfig = {
  estimateLineItemURIV2: environment.estimateLineItemURIV2,
};