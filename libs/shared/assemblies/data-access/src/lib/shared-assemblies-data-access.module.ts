import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AssembliesService } from './services/assemblies.service';
import { AssembliesConfig } from './config/assemblies.config';

@NgModule({
  imports: [CommonModule],
  providers: [
    AssembliesService
  ],
})
export class SharedAssembliesDataAccessModule {
  static forRoot(config: AssembliesConfig): ModuleWithProviders<SharedAssembliesDataAccessModule> {
    return {
      ngModule: SharedAssembliesDataAccessModule,
      providers: [{ provide: AssembliesConfig, useValue: config }]
    };
  }
}
