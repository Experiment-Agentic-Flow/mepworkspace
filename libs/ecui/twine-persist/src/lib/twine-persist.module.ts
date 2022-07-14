import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { TwinePersistConfig } from './config/models/TwinePersistConfig';
import { TwinePersistConfigService } from './config/services/twine-persist-config.service';
// import * as fromFeature from './+state/feature/feature.reducer';
// import { FeatureEffects } from './+state/feature/feature.effects';
//import { FeatureFacade } from './+state/feature/feature.facade';
// import * as fromAppconfig from './+state/appconfig/appconfig.reducer';
// import { AppconfigEffects } from './+state/appconfig/appconfig.effects';
// import { AppconfigFacade } from './+state/appconfig/appconfig.facade';
import '../../../utils-common/src/lib/components/extensions/extensions.module'

@NgModule({
  imports: [
    CommonModule,
    // StoreModule.forFeature(fromFeature.FEATURE_FEATURE_KEY, fromFeature.featureReducer),
    // EffectsModule.forFeature([FeatureEffects]),
    // StoreModule.forFeature(fromAppconfig.APPCONFIG_FEATURE_KEY, fromAppconfig.reducer),
    // EffectsModule.forFeature([AppconfigEffects]),
    
  ],
  providers: [
   // FeatureFacade,
    //AppconfigFacade
  ]
})
export class TwinePersistModule {
  public static forRoot(config: TwinePersistConfig): ModuleWithProviders<TwinePersistModule> {
    return {
      ngModule: TwinePersistModule,
      providers: [
        {
          provide: TwinePersistConfigService,
          useValue: config
        }
      ]
    };
  }
}
