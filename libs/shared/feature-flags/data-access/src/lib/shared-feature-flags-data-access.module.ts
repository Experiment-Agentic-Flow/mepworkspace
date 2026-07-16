import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { FeatureFlagsEffects } from './+state/feature-flags/feature-flags.effects';
import { FeatureFlagsFacade } from './+state/feature-flags/feature-flags.facade';
import * as fromFeatureFlags from './+state/feature-flags/feature-flags.reducer';
import { MepFeatureConfig } from './config/feature-flags-config';
import { MepFeatureConfigService } from './config/feature-flags-config.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlagsApiService } from './api-services/feature-flags-api.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromFeatureFlags.FEATURE_FLAGS_FEATURE_KEY, fromFeatureFlags.reducer),
    EffectsModule.forFeature([FeatureFlagsEffects]),
  ],
  providers: [FeatureFlagsFacade],
})
export class SharedFeatureFlagsDataAccessModule {
  static forRoot(config: MepFeatureConfig): ModuleWithProviders<SharedFeatureFlagsDataAccessModule> {
    return {
      ngModule: SharedFeatureFlagsDataAccessModule,
      providers: [
        { provide: MepFeatureConfigService, useValue: config },
        { provide: FeatureFlagsApi, useExisting: FeatureFlagsApiService },
      ],
    };
  }
}
