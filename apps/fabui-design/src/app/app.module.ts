import { HTTP_INTERCEPTORS, HttpClient, HttpClientModule } from '@angular/common/http';
import { CUSTOM_ELEMENTS_SCHEMA, Injectable, NgModule, inject, provideAppInitializer } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { Observable, of } from 'rxjs';
import { FabuiProjectsDataAccessModule } from '@hcworkspace/fabui-design/projects/data-access';
import { FabuiDataAccessModule } from '@hcworkspace/fabui-design/shared/data-access';
import {
  HttpInterceptService,
  MepAuthenticateEffects,
  MepAuthenticateFacade,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedApplicationSettingsDataAccessModule } from '@hcworkspace/shared/application-settings/data-access';
import { SharedApplicationNavigationDataAccessModule } from '@hcworkspace/shared/application/navigation/data-access';
import {
  NAVIGATION_STATE_SERVICE,
  SharedApplicationNavigationFeatureModule,
} from '@hcworkspace/shared/application/navigation/feature';
import { ConnectionInterruptedComponent } from '@hcworkspace/shared/application/network/feature';
import {
  SharedApplicationLoginOrchestrationDataAccessModule,
  StateService as SharedLoginOrchestrationStateServiceInterface,
} from '@hcworkspace/shared/application/login-orchestration/data-access';
import { SharedFeatureFlagsDataAccessModule } from '@hcworkspace/shared/feature-flags/data-access';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import {
  SharedLegacyUtilsCommonModule,
  StateService as UtilsCommonStateServiceInterface,
} from '@hcworkspace/shared/legacy/utils-common';
import {
  PROJECTS_FEATURE_KEY,
  ProjectsConfig,
  ProjectsEffects,
  initialState as projectsInitialState,
  reducer as projectsReducer,
} from '@hcworkspace/shared/platform/projects/data-access';
import { SharedMepLicenseDataAccessModule } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { SharedUserInterfaceMepToastModule } from '@hcworkspace/shared/user-interface/mep-toast';
import { provideTransloco, TRANSLOCO_LOADER, TranslocoLoader, TranslocoModule, Translation } from '@jsverse/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { EffectsModule } from '@ngrx/effects';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { environment } from '../environments/environment';
import { metaReducers, reducers } from './+state/app.reducer';
import { AuthRedirectEffects } from './+state/auth-redirect.effects';
import { FabuiDesignSessionPersistenceEffects } from './+state/fabui-design-session-persistence.effects';
import { FabuiDesignLoginLicenseOrchestrationEffects } from './+state/login-license-orchestration.effects';
import { AppComponent } from './app.component';
import { appRoutes } from './app.routes';
import { FabuiLayoutComponent } from './layout/fabui-layout.component';
import { applicationSettingsConfig } from './module-configs/application-settings.config';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { mepFeatureConfig } from './module-configs/mep-feature.config';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { navigationConfig } from './module-configs/navigation.config';
import { projectsConfig } from './module-configs/projects.config';
import { FabuiDesignSessionRestoreService } from './module-services/fabui-design-session-restore.service';
import { LoginOrchestrationStateService } from './module-services/login-orchestration-state.service';
import { NavigationStateService } from './module-services/navigation-state.service';
import { UtilsCommonStateService } from './module-services/utils-common-state.service';
import {
  ASSEMBLY_FEATURE_KEY,
  assemblyReducer,
  initialAssemblyState,
  AssemblyEffects,
} from '@hcworkspace/fabui-design/shared/data-access';

// HTTP loader that serves app-level translation assets
@Injectable({ providedIn: 'root' })
class TranslocoHttpLoader implements TranslocoLoader {
  private readonly http = inject(HttpClient);

  getTranslation(lang: string): Observable<Translation> {
    return this.http.get<Translation>(`/assets/i18n/${lang}.json`);
  }
}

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
    SharedLegacyUiModule,
    SharedLegacyUtilsCommonModule,
    RouterModule.forRoot(appRoutes),
    StoreModule.forRoot(reducers, { metaReducers }),
    StoreModule.forFeature(PROJECTS_FEATURE_KEY, projectsReducer, { initialState: projectsInitialState }),
    StoreModule.forFeature(ASSEMBLY_FEATURE_KEY, assemblyReducer, { initialState: initialAssemblyState }),
    FabuiDataAccessModule,
    FabuiProjectsDataAccessModule,
    EffectsModule.forRoot([
      MepAuthenticateEffects,
      AuthRedirectEffects,
      FabuiDesignSessionPersistenceEffects,
      FabuiDesignLoginLicenseOrchestrationEffects,
      ProjectsEffects,
      AssemblyEffects,
    ]),
    SharedApplicationSettingsDataAccessModule.forRoot(applicationSettingsConfig),
    StoreRouterConnectingModule.forRoot(),
    StoreDevtoolsModule.instrument({ maxAge: 25, logOnly: false }),
    TranslocoModule, // Required by shared libraries
    TranslocoLocaleModule,
    FabuiLayoutComponent, // FAB UI-specific layout
    ConnectionInterruptedComponent, // Network connection status
  ],
  providers: [
    { provide: ENVIRONMENT_TYPE, useFactory: () => environment.type },
    { provide: ENVIRONMENT_REGION, useFactory: () => environment.region },
    { provide: HTTP_INTERCEPTORS, useClass: HttpInterceptService, multi: true },
    { provide: UtilsCommonStateServiceInterface, useExisting: UtilsCommonStateService },
    {
      provide: NAVIGATION_STATE_SERVICE,
      useExisting: NavigationStateService,
    },
    provideAppInitializer(() => {
      const authFacade = inject(MepAuthenticateFacade);
      const sessionRestore = inject(FabuiDesignSessionRestoreService);
      const storedToken = sessionRestore.restoreSessionToken();
      if (storedToken) {
        authFacade.setToken(storedToken);
      }
    }),
    { provide: SharedLoginOrchestrationStateServiceInterface, useExisting: LoginOrchestrationStateService },
    { provide: ProjectsConfig, useValue: projectsConfig },
    // Minimal Transloco config required by shared libraries (navigation, legacy-ui)
    provideTransloco({
      config: {
        availableLangs: ['en-US'],
        defaultLang: 'en-US',
        fallbackLang: 'en-US',
        reRenderOnLangChange: false,
        prodMode: true,
      },
      loader: TranslocoHttpLoader,
    }),
    provideTranslocoLocale(),
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  bootstrap: [AppComponent],
})
export class AppModule {}
