import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule, inject, provideAppInitializer } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import {
  HttpInterceptService,
  MepAuthenticateActionTypes,
  MepAuthenticateEffects,
  MepAuthenticateFacade,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedApplicationNavigationDataAccessModule } from '@hcworkspace/shared/application/navigation/data-access';
import {
  NAVIGATION_STATE_SERVICE,
  SharedApplicationNavigationFeatureModule,
} from '@hcworkspace/shared/application/navigation/feature';
import { ConnectionInterruptedComponent } from '@hcworkspace/shared/application/network/feature';
import { SharedFeatureFlagsDataAccessModule } from '@hcworkspace/shared/feature-flags/data-access';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { SharedUserInterfaceMepToastModule } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoModule, provideTransloco } from '@jsverse/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { Actions, EffectsModule, ofType } from '@ngrx/effects';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { firstValueFrom, race, take, timer } from 'rxjs';
import { environment } from '../environments/environment';
import { metaReducers, reducers } from './+state/app.reducer';
import { AuthRedirectEffects } from './+state/auth-redirect.effects';
import { FabuiSessionPersistenceEffects } from './+state/fabui-session-persistence.effects';
import { FabuiLoginLicenseOrchestrationEffects } from './+state/login-license-orchestration.effects';
import { AppComponent } from './app.component';
import { appRoutes } from './app.routes';
import { FabuiLayoutComponent } from './layout/fabui-layout.component';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { mepFeatureConfig } from './module-configs/mep-feature.config';
import { navigationConfig } from './module-configs/navigation.config';
import { NavigationStateService } from './module-services/navigation-state.service';
import { TranslocoHttpLoader, getTranslocoConfig } from './transloco.loader';
import { apiMessagesConfig } from './module-configs/api-messages.config';
import { FabuiSessionRestoreService } from './module-services/fabui-session-restore.service';

import { FabuiDataAccessModule } from '@hcworkspace/fabui/shared/data-access';
import {
  PROJECTS_FEATURE_KEY,
  ProjectsConfig,
  ProjectsEffects,
  initialState as projectsInitialState,
  reducer as projectsReducer,
} from '@hcworkspace/shared/platform/projects/data-access';
import { projectsConfig } from './module-configs/projects.config';

import { API_SERVICE_BASE_URI } from './tokens';
import { FabuiApiMessagesDataAccessModule } from '@hcworkspace/fabui/shared/api-messages/data-access';
import {
  FabuiProjectsDataAccessModule,
  ProjectsDataAccessConfig,
} from '@hcworkspace/fabui/projects/data-access';
import {
  FabuiPickListDataAccessModule,
  PickListDataAccessConfig,
} from '@hcworkspace/fabui/shared/picklist/data-access';
import {
  FabuiViewer3DDataAccessModule,
  Viewer3DDataAccessConfig,
} from '@hcworkspace/fabui/viewer3D/data-access';
import {
  SharedApplicationLoginOrchestrationDataAccessModule,
  StateService as SharedLoginOrchestrationStateServiceInterface,
} from '@hcworkspace/shared/application/login-orchestration/data-access';
import { LoginOrchestrationStateService } from './module-services/login-ochestration-state.service';
import { SharedApplicationSettingsDataAccessModule } from 'libs/shared/application-settings/data-access/src/lib/shared-application-settings-data-access.module';
import { applicationSettingsConfig } from './module-configs/application-settings.config';


@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    HttpClientModule,
    SharedFeatureFlagsDataAccessModule.forRoot(mepFeatureConfig),
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig),
    SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
    SharedApplicationNavigationFeatureModule,
    SharedUserInterfaceMepToastModule,
    SharedApplicationLoginOrchestrationDataAccessModule,
    RouterModule.forRoot(appRoutes),
    StoreModule.forRoot(reducers, { metaReducers }),

    StoreModule.forFeature(PROJECTS_FEATURE_KEY, projectsReducer, { initialState: projectsInitialState }),
    FabuiDataAccessModule,

    EffectsModule.forRoot([
      MepAuthenticateEffects,
      AuthRedirectEffects,
      FabuiSessionPersistenceEffects,
      FabuiLoginLicenseOrchestrationEffects,
      ProjectsEffects,
    ]),

    SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),

    StoreRouterConnectingModule.forRoot(),
    StoreDevtoolsModule.instrument({ maxAge: 25, logOnly: false }),
    TranslocoModule,
    TranslocoLocaleModule,
    FabuiLayoutComponent,
    ConnectionInterruptedComponent,

    FabuiApiMessagesDataAccessModule.forRoot(apiMessagesConfig),
    FabuiProjectsDataAccessModule,
    FabuiPickListDataAccessModule,
    FabuiViewer3DDataAccessModule,
  ],
  providers: [
    { provide: ENVIRONMENT_TYPE, useFactory: () => environment.type },
    { provide: ENVIRONMENT_REGION, useFactory: () => environment.region },
    { provide: HTTP_INTERCEPTORS, useClass: HttpInterceptService, multi: true },
    {
      provide: NAVIGATION_STATE_SERVICE,
      useExisting: NavigationStateService,
    },
    provideAppInitializer(() => {
      const actions$ = inject(Actions);
      const authFacade = inject(MepAuthenticateFacade);
      const sessionRestore = inject(FabuiSessionRestoreService);
      const storedToken = sessionRestore.restoreSessionToken();
      if (storedToken) {
        authFacade.setToken(storedToken);
      }

      authFacade.getSession();

      return firstValueFrom(
        race(
          actions$.pipe(
            ofType(
              MepAuthenticateActionTypes.SessionAcquired,
              MepAuthenticateActionTypes.GetSessionError
            ),
            take(1)
          ),
          timer(5000)
        )
      );
    }),

    { provide: SharedLoginOrchestrationStateServiceInterface, useExisting: LoginOrchestrationStateService },

    { provide: ProjectsConfig, useValue: projectsConfig },

    provideTransloco({
      config: getTranslocoConfig(),
      loader: TranslocoHttpLoader,
    }),
    provideTranslocoLocale(),

    {
      provide: ProjectsDataAccessConfig,
      useFactory: (corsaApiUrl: string): ProjectsDataAccessConfig => ({ corsaApiUrl }),
      deps: [API_SERVICE_BASE_URI],
    },
    {
      provide: PickListDataAccessConfig,
      useFactory: (corsaApiUrl: string): PickListDataAccessConfig => ({ corsaApiUrl }),
      deps: [API_SERVICE_BASE_URI],
    },
    {
      provide: Viewer3DDataAccessConfig,
      useFactory: (corsaApiUrl: string): Viewer3DDataAccessConfig => ({ corsaApiUrl }),
      deps: [API_SERVICE_BASE_URI],
    }
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  bootstrap: [AppComponent],
})
export class AppModule {}
