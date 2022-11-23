import { AssembliesConfig } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { environment } from '../../environments/environment';

export const assembliesConfig: AssembliesConfig = {
  assetURI: environment.assetsURI,
};
