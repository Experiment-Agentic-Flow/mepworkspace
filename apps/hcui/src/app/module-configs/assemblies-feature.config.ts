
import { AssembliesFeatureConfig } from '@hcworkspace/shared/estimating/custom-assemblies/feature';
import { environment } from '../../environments/environment';

export const assembliesFeatureConfig: AssembliesFeatureConfig = {
  regionsIndustriesConfig: environment.workbenchRegionsIndustriesConfig,
};
