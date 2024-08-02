import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AssemblyLibraryDataAccessConfig } from './config/assembly-library-data-access.config';
import { AssembliesApi } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/api';
import { AssembliesApiService } from './api-services/assemblies-api.service';

@NgModule({
  imports: [CommonModule],
})
export class SharedContentProviderAssemblyLibraryAssembliesDataAccessModule {
  static forRoot(
    config: AssemblyLibraryDataAccessConfig
  ): ModuleWithProviders<SharedContentProviderAssemblyLibraryAssembliesDataAccessModule> {
    return {
      ngModule: SharedContentProviderAssemblyLibraryAssembliesDataAccessModule,
      providers: [{ provide: AssemblyLibraryDataAccessConfig, useValue: config }, {provide: AssembliesApi , useExisting: AssembliesApiService}],
    };
  }
}
