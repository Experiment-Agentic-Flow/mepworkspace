import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { MepFeatureConfig } from './config/feature-flags-config';
import { MepFeatureConfigService } from './config/feature-flags-config.service';

@NgModule({
  imports: [CommonModule],
})
export class SharedFeatureFlagsDataAccessModule {
  static forRoot(config: MepFeatureConfig): ModuleWithProviders<SharedFeatureFlagsDataAccessModule> {
    return {
      ngModule: SharedFeatureFlagsDataAccessModule,
      providers: [{ provide: MepFeatureConfigService, useValue: config }],
    };
  }
}
