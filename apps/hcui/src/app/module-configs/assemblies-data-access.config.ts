import { environment } from '../../environments/environment';
import { AssembliesDataAccessConfig } from '@hcworkspace/shared/content/provider/topaz/assemblies/data-access';

export const assembliesDataAccessConfig: AssembliesDataAccessConfig = {
  topazAssemblyURI: environment.topazAssemblyURI,
  topazAssembliesURI: environment.topazAssembliesURI,
};
