import { AssembliesConfig as AssembliesConfigOld } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssembliesConfig } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { environment } from '../../environments/environment';

export const assembliesConfigOld: AssembliesConfigOld = {
  assetURI: environment.assetURI,
};

export const assembliesConfig: AssembliesConfig = {
  assetURI: environment.assetURI,
  assemblyURI: environment.assemblyURI,
};