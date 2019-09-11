import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { EulaComponent } from './eula/eula.component';
import { SettingsMenuComponent } from './settings-menu/settings-menu.component';
import { StoreModule } from '@ngrx/store';
import { DxPopoverModule, DxPopupModule, DxFormModule, DxValidationSummaryModule, DxButtonModule } from 'devextreme-angular';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { EffectsModule } from '@ngrx/effects';
import { HttpinterceptService, authreducer, AuthEffects } from '@hcworkspace/persist';
import { LoggerModule } from '@hcworkspace/logger';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { McaaAuthenticationComponent } from './mcaa-authentication/mcaa-authentication.component';

export const authenticateRoutes: Route[] = [
  {path: 'eula', component: EulaComponent}
];
@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    DxPopoverModule,
    DxPopupModule,
    DxFormModule,
    DxValidationSummaryModule,
    DxButtonModule,
    LoggerModule,
    FeatureToggleModule,
    StoreModule.forFeature('auth', authreducer),
    EffectsModule.forFeature([AuthEffects]),

  ],
  declarations: [LoginComponent, SettingsMenuComponent, EulaComponent, McaaAuthenticationComponent],
  exports: [SettingsMenuComponent, LoginComponent, EulaComponent]
  ,
  providers: [ {
    provide: HTTP_INTERCEPTORS,
    useClass: HttpinterceptService,
    multi: true
  },
],
})
export class AuthenticateModule {}



