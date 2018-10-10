// import { reducers, AppState } from './store/app.reducer';
import { HttpinterceptService } from './services/httpintercept.service';
import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { ActiveUserComponent } from './active-user/active-user.component';
import { StoreModule } from '@ngrx/store';
import { DevExtremeModule } from 'devextreme-angular';

// import {
//   initialState as userInitialState,
//   userReducer
// } from './+state/user.reducer';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { CredentialService } from './services/credential.service';
import { CookieService } from 'ngx-cookie-service';
import { CredentialConfig } from './config/models/CredentialConfig';
import { CredentialConfigService } from './config/services/credential-config.service';
import { EffectsModule } from '@ngrx/effects';
import { authreducer } from './+ngstate/reducers/auth.reducer';
//import { UserEffects } from './+state/user.effects';
//import { UserFacade } from './+state/user.facade';

export const authenticateRoutes: Route[] = [];
@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    DevExtremeModule,
    StoreModule.forFeature('auth', authreducer),
    // StoreModule.forRoot(reducers,{}), // Without this declaration it throws ReducerManager error
    // StoreModule.forFeature('user', userReducer, {
    //   initialState: userInitialState
    // }),
  //  EffectsModule.forFeature([UserEffects])
  ],
  declarations: [LoginComponent, ActiveUserComponent],
  exports: [ActiveUserComponent, LoginComponent]
  //providers: [UserFacade]
  ,
  providers: [ {
    provide: HTTP_INTERCEPTORS,
    useClass: HttpinterceptService,
    multi: true
  },
  CookieService
],
})
export class AuthenticateModule {

  public static forRoot(config: CredentialConfig): ModuleWithProviders {
    return {
      ngModule: AuthenticateModule,
      providers: [
        CredentialService, {
          provide: CredentialConfigService,
          useValue: config
        }
      ]
    }
  }
}



