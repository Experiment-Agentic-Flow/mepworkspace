import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  DiscoveryDataAccessConfig,
} from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';

@NgModule({
  imports: [CommonModule],
})
export class SxuiSearchDataAccessModule {
  static forRoot(
    config: DiscoveryDataAccessConfig
  ): ModuleWithProviders<SxuiSearchDataAccessModule> {
    return {
      ngModule: SxuiSearchDataAccessModule,
      providers: [
        { provide: DiscoveryDataAccessConfig, useValue: config },
      ],
    };
  }
}
