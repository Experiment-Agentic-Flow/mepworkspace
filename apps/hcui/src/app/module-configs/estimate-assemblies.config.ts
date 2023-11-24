import { EstimateAssembliesConfig } from '@hcworkspace/hcui/takeoff/estimate-assemblies/data-access';
import { environment } from '../../environments/environment';

export const estimateAssembliesConfig: EstimateAssembliesConfig = {
  estimateLineItemURI: environment.estimateLineItemURI,
  estimateLineItemURIV2: environment.estimateLineItemURIV2,
};
