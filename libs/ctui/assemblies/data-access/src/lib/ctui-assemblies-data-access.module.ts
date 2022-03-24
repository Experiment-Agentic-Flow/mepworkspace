import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { AssembliesConfig } from './config/assemblies.config';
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
