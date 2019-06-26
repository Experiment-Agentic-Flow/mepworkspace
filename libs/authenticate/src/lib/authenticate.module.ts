import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { SettingsMenuComponent } from './settings-menu/settings-menu.component';
import { StoreModule } from '@ngrx/store';
import { DxPopoverModule } from 'devextreme-angular';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { EffectsModule } from '@ngrx/effects';
import { HttpinterceptService, authreducer, AuthEffects } from '@hcworkspace/persist';
import { LoggerModule } from '@hcworkspace/logger';
import { FeatureToggleModule } from 'ngx-feature-toggle';

export const authenticateRoutes: Route[] = [];
@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    DxPopoverModule,
    LoggerModule,
    FeatureToggleModule,
    StoreModule.forFeature('auth', authreducer),
    EffectsModule.forFeature([AuthEffects]),

  ],
  declarations: [LoginComponent, SettingsMenuComponent],
  exports: [SettingsMenuComponent, LoginComponent]
  ,
  providers: [ {
    provide: HTTP_INTERCEPTORS,
    useClass: HttpinterceptService,
    multi: true
  },
],
})
export class AuthenticateModule {}



