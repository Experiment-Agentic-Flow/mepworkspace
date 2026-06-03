import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { APP_INITIALIZER, CUSTOM_ELEMENTS_SCHEMA, Injectable, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { Observable, of } from 'rxjs';
import { CorsaBearerInterceptor, FabuiDataAccessModule } from '@hcworkspace/fabui-design/shared/data-access';
import {
  HttpInterceptService,
  MepAuthenticateEffects,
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
import { provideTransloco, TranslocoLoader, TranslocoModule, Translation } from '@jsverse/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { ModusAngularComponentsModule } from '@trimble-oss/moduswebcomponents-angular';
import { EffectsModule } from '@ngrx/effects';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { environment } from '../environments/environment';
import { FABUI_DESIGN_3D_VIEWER_REMOTE_URL, FABUI_DESIGN_CORSA_API_URI, IconModeService } from '@hcworkspace/fabui-design/shared/util';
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
import { LoginOrchestrationStateService } from './module-services/login-orchestration-state.service';
import { NavigationStateService } from './module-services/navigation-state.service';
import { UtilsCommonStateService } from './module-services/utils-common-state.service';
import {
  ASSEMBLY_FEATURE_KEY,
  assemblyReducer,
  initialAssemblyState,
  AssemblyEffects,
} from '@hcworkspace/fabui-design/shared/data-access';

// No-op Transloco loader. fabui-design does not ship translations of its own;
// Transloco is only retained to satisfy shared libraries that use the
// *transloco directive internally. Returning an empty translation map avoids
// any HTTP calls or i18n asset management in this app.
@Injectable({ providedIn: 'root' })
class TranslocoNoopLoader implements TranslocoLoader {
  getTranslation(_lang: string): Observable<Translation> {
    return of({});
  }
}

/** Ensures {@link IconModeService} is constructed at bootstrap so modus-wc-icon ↔ CSS bridge runs app-wide. */
function initIconMode(iconMode: IconModeService): () => void {
  return () => {
    void iconMode.getMode();
  };
}

/** Map app-specific env labels to values accepted by {@link ENVIRONMENT_TYPE} in shared platform libraries. */
function resolvePlatformEnvironmentType(): 'dev' | 'stg' | 'prod' {
  if (environment.type === 'prod-local') {
    return 'prod';
  }
  const t = environment.type;
  if (t === 'dev' || t === 'stg' || t === 'prod') {
    return t;
  }
  throw new Error(`Unsupported fabui-design environment.type for platform tokens: ${t}`);
}

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    HttpClientModule,
    // Single Modus WC registration (APP_INITIALIZER). See docs/troubleshooting/MODUS-2.0-FIX.md
    ModusAngularComponentsModule,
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
    {
      provide: APP_INITIALIZER,
      useFactory: initIconMode,
      deps: [IconModeService],
      multi: true,
    },
    { provide: ENVIRONMENT_TYPE, useFactory: () => resolvePlatformEnvironmentType() },
    { provide: ENVIRONMENT_REGION, useFactory: () => environment.region },
    { provide: FABUI_DESIGN_CORSA_API_URI, useValue: environment.corsaURI },
    { provide: FABUI_DESIGN_3D_VIEWER_REMOTE_URL, useValue: environment.fab3dViewerRemoteUrl ?? 'http://localhost:4202' },
    { provide: HTTP_INTERCEPTORS, useClass: CorsaBearerInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: HttpInterceptService, multi: true },
    { provide: UtilsCommonStateServiceInterface, useExisting: UtilsCommonStateService },
    {
      provide: NAVIGATION_STATE_SERVICE,
      useExisting: NavigationStateService,
    },
    { provide: SharedLoginOrchestrationStateServiceInterface, useExisting: LoginOrchestrationStateService },
    { provide: ProjectsConfig, useValue: projectsConfig },
    provideTransloco({
      config: {
        availableLangs: ['en-US'],
        defaultLang: 'en-US',
        fallbackLang: 'en-US',
        reRenderOnLangChange: false,
        prodMode: true,
      },
      loader: TranslocoNoopLoader,
    }),
    provideTranslocoLocale(),
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  bootstrap: [AppComponent],
})
export class AppModule {}
