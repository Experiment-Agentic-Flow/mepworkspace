import { AssembliesConfig } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { AssembliesConfig as AssembliesConfigOld } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { environment } from '../../environments/environment';

export const assembliesConfigOld: AssembliesConfigOld = {
  assetURI: environment.assetsURI,
};

export const assembliesConfig: AssembliesConfig = {
  assemblyURI: environment.assembliesURI,
};
