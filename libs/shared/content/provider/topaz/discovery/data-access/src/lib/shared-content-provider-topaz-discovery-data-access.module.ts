import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DiscoveryDataAccessConfig } from './config/discovery-data-access.config';
import { DiscoveryFiqlQueryService } from './services/discovery-fiql-query.service';

@NgModule({
  imports: [CommonModule],
})
export class SharedContentProviderTopazDiscoveryDataAccessModule {
  static forRoot(
    config: DiscoveryDataAccessConfig
  ): ModuleWithProviders<SharedContentProviderTopazDiscoveryDataAccessModule> {
    return {
      ngModule: SharedContentProviderTopazDiscoveryDataAccessModule,
      providers: [{ provide: DiscoveryDataAccessConfig, useValue: config }, DiscoveryFiqlQueryService],
    };
  }
}
