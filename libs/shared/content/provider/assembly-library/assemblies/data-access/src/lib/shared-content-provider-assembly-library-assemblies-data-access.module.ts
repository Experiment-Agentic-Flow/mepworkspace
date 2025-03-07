import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AssemblyLibraryDataAccessConfig } from './config/assembly-library-data-access.config';
import { SharedDesignationsDataAccessModule } from '@hcworkspace/hcui/takeoff/designations/data-access';

@NgModule({
  imports: [CommonModule, SharedDesignationsDataAccessModule],
})
export class SharedContentProviderAssemblyLibraryAssembliesDataAccessModule {
  static forRoot(
    config: AssemblyLibraryDataAccessConfig
  ): ModuleWithProviders<SharedContentProviderAssemblyLibraryAssembliesDataAccessModule> {
    return {
      ngModule: SharedContentProviderAssemblyLibraryAssembliesDataAccessModule,
      providers: [{ provide: AssemblyLibraryDataAccessConfig, useValue: config }],
    };
  }
}
