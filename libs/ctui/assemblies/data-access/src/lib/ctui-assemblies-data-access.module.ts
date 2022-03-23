import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AssembliesConfig } from './services/assemblies.config';
import { AssembliesService } from './services/assemblies.service';

@NgModule({
  imports: [CommonModule],
  providers: [
    AssembliesService
  ],
})
export class CtuiAssembliesDataAccessModule {
  static forRoot(config: AssembliesConfig): ModuleWithProviders<CtuiAssembliesDataAccessModule> {
    return {
      ngModule: CtuiAssembliesDataAccessModule,
      providers: [{ provide: AssembliesConfig, useValue: config }]
    };
  }
}
