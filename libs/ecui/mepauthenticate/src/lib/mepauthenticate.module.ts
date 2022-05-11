import { NgModule, ModuleWithProviders } from '@angular/core';
import { MepauthenticateComponent } from './mepauthenticate.component';
import { LoginComponent } from './login/login.component';
import { MepAuthConfig } from './config/MepAuthConfig';
import { MepAuthConfigService } from './config/MepAuthConfigService';
import { CommonModule } from '@angular/common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { RouterModule } from '@angular/router';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { TranslocoModule } from '@ngneat/transloco';
import { HttpinterceptService, authreducer, AuthEffects } from '@hcworkspace/ecui/twine-persist';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { AUTH_FEATURE_KEY } from '@hcworkspace/ecui/twine-persist';

@NgModule({
  declarations: [MepauthenticateComponent, LoginComponent],
  imports: [
    CommonModule,
    UtilsCommonModule,
    RouterModule,
    FeatureToggleModule,
    StoreModule.forFeature(AUTH_FEATURE_KEY, authreducer),
    EffectsModule.forFeature([AuthEffects]),
    TranslocoModule
  ],
  exports: [MepauthenticateComponent, LoginComponent]
})
export class MepauthenticateModule {
  static forRoot(config: MepAuthConfig): ModuleWithProviders<MepauthenticateModule> {
    return {
      ngModule: MepauthenticateModule,
      providers: [
        { provide: MepAuthConfigService, useValue: config },
        {
          provide: HTTP_INTERCEPTORS,
          useClass: HttpinterceptService,
          multi: true
        },
      ]
    };
  }
}
