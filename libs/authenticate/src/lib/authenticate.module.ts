import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { EulaComponent } from './eula/eula.component';
import { SettingsMenuComponent } from './settings-menu/settings-menu.component';
import { StoreModule } from '@ngrx/store';
import { DxPopoverModule, DxPopupModule, DxButtonModule,DxTextBoxModule } from 'devextreme-angular';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { EffectsModule } from '@ngrx/effects';
import { HttpinterceptService, authreducer, AuthEffects } from '@hcworkspace/persist';
import { LoggerModule } from '@hcworkspace/logger';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { McaaAuthService } from './services/mcaa-auth.service';
import { McaaAuthenticationComponent } from './mcaa-authentication/mcaa-authentication.component';
import { UtilsCommonModule } from '@hcworkspace/utils-common';
import { AuthConfig } from 'libs/authenticate/src/lib/config/auth.config';

export const authenticateRoutes: Route[] = [
  { path: 'eula', component: EulaComponent }
];
@NgModule({
  imports: [
    CommonModule,
    UtilsCommonModule,
    RouterModule,
    DxPopoverModule,
    DxPopupModule,
    DxButtonModule,
    DxTextBoxModule,
    LoggerModule,
    FeatureToggleModule,
    StoreModule.forFeature('auth', authreducer),
    EffectsModule.forFeature([AuthEffects])
  ],
  declarations: [LoginComponent, SettingsMenuComponent, EulaComponent, McaaAuthenticationComponent],
  exports: [SettingsMenuComponent, LoginComponent, EulaComponent,McaaAuthenticationComponent],
  providers: [ {
    provide: HTTP_INTERCEPTORS,
    useClass: HttpinterceptService,
    multi: true
    },
    McaaAuthService
  ]
})
export class AuthenticateModule {
  static forRoot(config: AuthConfig): ModuleWithProviders {
    return {
      ngModule: AuthenticateModule,
      providers: [{ provide: AuthConfig, useValue: config }]
    };
  }
}