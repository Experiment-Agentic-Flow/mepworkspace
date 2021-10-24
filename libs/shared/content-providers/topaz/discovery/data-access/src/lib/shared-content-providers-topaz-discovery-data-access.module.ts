import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DiscoveryDataAccessConfig } from './config/discovery-data-access.config';
import { DiscoveryFiqlQueryService } from './services/discovery-fiql-query.service';

@NgModule({
  imports: [CommonModule],
})
export class SharedContentProvidersTopazDiscoveryDataAccessModule {
  static forRoot(
    config: DiscoveryDataAccessConfig
  ): ModuleWithProviders<SharedContentProvidersTopazDiscoveryDataAccessModule> {
    return {
      ngModule: SharedContentProvidersTopazDiscoveryDataAccessModule,
      providers: [{ provide: DiscoveryDataAccessConfig, useValue: config }, DiscoveryFiqlQueryService],
    };
  }
}
