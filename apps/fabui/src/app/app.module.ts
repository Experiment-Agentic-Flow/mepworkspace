import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule } from '@angular/common'; 
import { HttpClientModule, HttpClient, HTTP_INTERCEPTORS } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { AppComponent } from './app.component';
import { appRoutes } from './app.routes';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { reducers, metaReducers } from './+state/app.reducer';
import { ENVIRONMENT_TYPE, ENVIRONMENT_REGION } from '@hcworkspace/shared/platform/tokens';
import { environment } from '../environments/environment';
import { TranslocoModule, provideTransloco } from '@jsverse/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { SharedMepAuthenticateDataAccessModule, HttpInterceptService, MepAuthenticateEffects } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { mepAuthenticateDataAccessConfig } from './mep-authenticate-data-access.config';
import { SharedApplicationNavigationDataAccessModule } from '@hcworkspace/shared/application/navigation/data-access';
import { navigationConfig } from './module-configs/navigation.config';
import { NAVIGATION_STATE_SERVICE, SharedApplicationNavigationFeatureModule } from '@hcworkspace/shared/application/navigation/feature';
import { SharedUserInterfaceMepToastModule } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoHttpLoader, getTranslocoConfig } from './transloco.loader';
import { NavigationStateService } from './module-services/navigation-state.service';
import { AuthRedirectEffects } from './+state/auth-redirect.effects';

@NgModule({
  declarations: [AppComponent],  imports: [
    BrowserModule,
    CommonModule,
    HttpClientModule,
    RouterModule.forRoot(appRoutes),
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
    SharedApplicationNavigationFeatureModule,
    SharedUserInterfaceMepToastModule,
    StoreModule.forRoot(reducers, { metaReducers }),
    EffectsModule.forRoot([MepAuthenticateEffects, AuthRedirectEffects]),
    StoreRouterConnectingModule.forRoot(),
    StoreDevtoolsModule.instrument({ maxAge: 25, logOnly: false }),
    TranslocoModule,
    TranslocoLocaleModule,
  ],  providers: [
    { provide: ENVIRONMENT_TYPE, useFactory: () => environment.type },
    { provide: ENVIRONMENT_REGION, useValue: 'NA' },
    { provide: HTTP_INTERCEPTORS, useClass: HttpInterceptService, multi: true },
    {
      provide: NAVIGATION_STATE_SERVICE,
      useExisting: NavigationStateService,
    },
    provideTransloco({
      config: getTranslocoConfig(),
      loader: TranslocoHttpLoader,
    }),
    provideTranslocoLocale(),
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
