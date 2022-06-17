import { AssembliesConfig } from '@hcworkspace/shared/assemblies/data-access';
import { environment } from '../../environments/environment';

export const assembliesConfig: AssembliesConfig = {
  assetURI: environment.assetURI,
  assetManagerEnvironment: environment.assetManagerEnvironment
}
