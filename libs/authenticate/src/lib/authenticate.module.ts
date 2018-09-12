import { reducers, AppState } from './store/app.reducer';
import { HttpinterceptService } from './services/httpintercept.service';
import { AuthgardService } from './services/authgard.service';
import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Route } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { HeaderComponent } from './header/header.component';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { DevExtremeModule } from 'devextreme-angular';
 
// import {
//   initialState as userInitialState,
//   userReducer
// } from './+state/user.reducer';
import { HelloworldComponent } from './helloworld/helloworld.component';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { CredentialService } from './services/credential.service';
//import { UserEffects } from './+state/user.effects';
//import { UserFacade } from './+state/user.facade';

export const authenticateRoutes: Route[] = [];
@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    DevExtremeModule,
    StoreModule.forRoot(reducers,{}), // Without this declaration it throws ReducerManager error
    // StoreModule.forFeature('user', userReducer, {
    //   initialState: userInitialState
    // }),
  //  EffectsModule.forFeature([UserEffects])
  ],
  declarations: [LoginComponent, HeaderComponent, HelloworldComponent],
  exports: [HeaderComponent, LoginComponent, HelloworldComponent]
  //providers: [UserFacade]
  ,
  providers: [ {
    provide: HTTP_INTERCEPTORS,
    useClass: HttpinterceptService,
    multi: true
  }],
})
export class AuthenticateModule {

  public static forRoot(environment: any): ModuleWithProviders {

    return {
        ngModule: AuthenticateModule,
        providers: [
          CredentialService,
            {
                provide: 'env', // you can also use InjectionToken
                useValue: environment
            }
        ]
    };
}



}
