import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { MepAuthenticateDataAccessConfig } from './config/mep-authenticate-data-access.config';
import { mepAuthenticateReducer, MEP_AUTHENTICATE_FEATURE_KEY } from './+state/mep-authenticate.reducer';
import { MepAuthenticateEffects } from './+state/mep-authenticate.effects';
import { AuthenticateApiService } from './api-service/authenticate-api.service';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(MEP_AUTHENTICATE_FEATURE_KEY, mepAuthenticateReducer),
    EffectsModule.forFeature([MepAuthenticateEffects]),
  ],
})
export class SharedMepAuthenticateDataAccessModule {
  static forRoot(config: MepAuthenticateDataAccessConfig): ModuleWithProviders<SharedMepAuthenticateDataAccessModule> {
    return {
      ngModule: SharedMepAuthenticateDataAccessModule,
      providers: [
        { provide: MepAuthenticateDataAccessConfig, useValue: config },
        { provide: AuthenticateApi, useExisting: AuthenticateApiService },
      ],
    };
  }
}
