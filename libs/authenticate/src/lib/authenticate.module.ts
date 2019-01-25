import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { ActiveUserComponent } from './active-user/active-user.component';
import { StoreModule } from '@ngrx/store';
import { DevExtremeModule } from 'devextreme-angular';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { EffectsModule } from '@ngrx/effects';
import { HttpinterceptService, authreducer, AuthEffects } from '@hcworkspace/persist';

export const authenticateRoutes: Route[] = [];
@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    DevExtremeModule,
    StoreModule.forFeature('auth', authreducer),
    EffectsModule.forFeature([AuthEffects]),

  ],
  declarations: [LoginComponent, ActiveUserComponent],
  exports: [ActiveUserComponent, LoginComponent]
  ,
  providers: [ {
    provide: HTTP_INTERCEPTORS,
    useClass: HttpinterceptService,
    multi: true
  },
],
})
export class AuthenticateModule {}



