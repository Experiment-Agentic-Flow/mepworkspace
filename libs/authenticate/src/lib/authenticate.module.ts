import { HttpinterceptService } from '../../../persist/src/lib/authenticate/services/httpintercept.service';
import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { ActiveUserComponent } from './active-user/active-user.component';
import { StoreModule } from '@ngrx/store';
import { DevExtremeModule } from 'devextreme-angular';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { CredentialService } from '../../../persist/src/lib/authenticate/services/credential.service';
import { CredentialConfig } from './config/models/CredentialConfig';
import { CredentialConfigService } from './config/services/credential-config.service';
// import { authreducer } from './+ngstate/reducers/auth.reducer';
import { EffectsModule } from '@ngrx/effects';
// import { AuthEffects } from './+ngstate/effects/auth.effects';
import { AuthFacade } from '../../../persist/src/lib/+state/authenticate/auth.facade';
import { authreducer, AuthEffects } from '@hcworkspace/persist';

export const authenticateRoutes: Route[] = [];
@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    DevExtremeModule,
    StoreModule.forFeature('auth', authreducer),
    EffectsModule.forFeature([AuthEffects])
  ],
  declarations: [LoginComponent, ActiveUserComponent],
  exports: [ActiveUserComponent, LoginComponent]
  ,
  providers: [ {
    provide: HTTP_INTERCEPTORS,
    useClass: HttpinterceptService,
    multi: true
  },
  AuthFacade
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



