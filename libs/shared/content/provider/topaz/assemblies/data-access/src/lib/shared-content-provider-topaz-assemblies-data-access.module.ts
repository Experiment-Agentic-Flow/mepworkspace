import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AssembliesDataAccessConfig } from './config/assemblies-data-access.config';

@NgModule({
  imports: [CommonModule],
})
export class SharedContentProviderTopazAssembliesDataAccessModule {
  static forRoot(
    config: AssembliesDataAccessConfig
  ): ModuleWithProviders<SharedContentProviderTopazAssembliesDataAccessModule> {
    return {
      ngModule: SharedContentProviderTopazAssembliesDataAccessModule,
      providers: [{ provide: AssembliesDataAccessConfig, useValue: config }],
    };
  }
}
