import { environment } from '../../environments/environment';
import { AssemblyLibraryDataAccessConfig } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';

export const assemblyLibraryDataAccessConfig: AssemblyLibraryDataAccessConfig = {
  assemblyLibraryURI: environment.topazAssemblyURI,
  assemblyLibraryAssembliesURI: environment.topazAssembliesURI,
};
