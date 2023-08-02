import { environment } from '../../environments/environment';
import { AssemblyTakeoffConfig } from '@hcworkspace/hcui/takeoff/assemblies/data-access';

export const assemblyTakeoffConfig: AssemblyTakeoffConfig = {
  estimateLineItemURI: environment.estimateLineItemURI,
  estimateLineItemURIV2: environment.estimateLineItemURIV2,
};