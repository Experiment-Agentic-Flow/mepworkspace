import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import {
  HttpInterceptService,
  MepAuthenticateEffects,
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
import { EffectsModule } from '@ngrx/effects';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { environment } from '../environments/environment';
import { metaReducers, reducers } from './+state/app.reducer';
import { AuthRedirectEffects } from './+state/auth-redirect.effects';
import { FabuiSessionPersistenceEffects } from './+state/fabui-session-persistence.effects';
import { FabuiLoginLicenseOrchestrationEffects } from './+state/login-license-orchestration.effects';
import { AppComponent } from './app.component';
import { appRoutes } from './app.routes';
import { FabuiLayoutComponent } from './layout/fabui-layout.component';
import { apiMessagesConfig } from './module-configs/api-messages.config';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { mepFeatureConfig } from './module-configs/mep-feature.config';
import { mepLicenseConfig } from './module-configs/mep-license.config';
import { navigationConfig } from './module-configs/navigation.config';
import { NavigationStateService } from './module-services/navigation-state.service';
import { TranslocoHttpLoader, getTranslocoConfig } from './transloco.loader';
import { webStorageConfig } from './module-configs/web-storage.config';

import {
  PROJECTS_FEATURE_KEY,
  ProjectsConfig,
  ProjectsEffects,
  initialState as projectsInitialState,
  reducer as projectsReducer,
} from '@hcworkspace/shared/platform/projects/data-access';
import { projectsConfig } from './module-configs/projects.config';

import { FabuiProjectsDataAccessModule, ProjectsDataAccessConfig } from '@hcworkspace/fabui/projects/data-access';
import { FabuiApiMessagesDataAccessModule } from '@hcworkspace/fabui/shared/api-messages/data-access';
import { provideWebStorage } from '@hcworkspace/fabui/shared/web-storage/data-access';
import {
  FabuiPickListDataAccessModule,
  PickListDataAccessConfig,
} from '@hcworkspace/fabui/shared/picklist/data-access';
import {
  FabuiSettingsDataAccessModule,
  SettingsDataAccessConfig,
} from '@hcworkspace/fabui/shared/settings/data-access';
import { FabuiTagsDataAccessModule, TagsDataAccessConfig } from '@hcworkspace/fabui/shared/tags/data-access';
import {
  FabuiBillOfMaterialsDataAccessModule,
  BillOfMaterialsDataAccessConfig,
} from '@hcworkspace/fabui/bill-of-materials/data-access';
import { SharedApplicationLoginOrchestrationDataAccessModule } from '@hcworkspace/shared/application/login-orchestration/data-access';
import { SharedApplicationSettingsDataAccessModule } from '@hcworkspace/shared/application-settings/data-access';
import { AuthCallbackErrorInterceptor } from './interceptors/auth-callback-error.interceptor';
import { applicationSettingsConfig } from './module-configs/application-settings.config';

import { API_SERVICE_BASE_URI } from './tokens';
import { WorkPackagesDataAccessConfig } from '@hcworkspace/fabui/work-packages/data-access';
import { LOGIN_ORCHESTRATION_SKU } from '@hcworkspace/shared/application/login-orchestration/data-access';
import { ProjectModelsDataAccessConfig } from '@hcworkspace/fabui/project-models/data-access';
import { AssembliesDataAccessConfig } from '@hcworkspace/fabui/assemblies/data-access';
import {
  AI_ASSISTANT_FEATURE_KEY,
  aiAssistantInitialState,
  aiAssistantReducer,
} from '@hcworkspace/fabui/ai-assistant/data-access';
import { AiAssistantConfig } from '@hcworkspace/fabui/ai-assistant/model';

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
    StoreModule.forFeature(AI_ASSISTANT_FEATURE_KEY, aiAssistantReducer, { initialState: aiAssistantInitialState }),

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
    FabuiSettingsDataAccessModule,
    FabuiTagsDataAccessModule,
    FabuiBillOfMaterialsDataAccessModule,
  ],
  providers: [
    { provide: ENVIRONMENT_TYPE, useFactory: () => environment.type },
    { provide: ENVIRONMENT_REGION, useFactory: () => environment.region },
    { provide: HTTP_INTERCEPTORS, useClass: HttpInterceptService, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: AuthCallbackErrorInterceptor, multi: true },
    {
      provide: NAVIGATION_STATE_SERVICE,
      useExisting: NavigationStateService,
    },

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
      provide: TagsDataAccessConfig,
      useFactory: (corsaApiUrl: string): TagsDataAccessConfig => ({ corsaApiUrl }),
      deps: [API_SERVICE_BASE_URI],
    },
    {
      provide: SettingsDataAccessConfig,
      useFactory: (corsaApiUrl: string): SettingsDataAccessConfig => ({ corsaApiUrl }),
      deps: [API_SERVICE_BASE_URI],
    },
    {
      provide: BillOfMaterialsDataAccessConfig,
      useFactory: (corsaApiUrl: string): BillOfMaterialsDataAccessConfig => ({
        corsaApiUrl,
        remoteEntry: environment.fab3dRemoteEntry,
      }),
      deps: [API_SERVICE_BASE_URI],
    },
    {
      provide: WorkPackagesDataAccessConfig,
      useFactory: (corsaApiUrl: string): WorkPackagesDataAccessConfig => ({ corsaApiUrl }),
      deps: [API_SERVICE_BASE_URI],
    },
    {
      provide: AssembliesDataAccessConfig,
      useFactory: (corsaApiUrl: string): AssembliesDataAccessConfig => ({ corsaApiUrl }),
      deps: [API_SERVICE_BASE_URI],
    },
    {
      provide: ProjectModelsDataAccessConfig,
      useFactory: (corsaApiUrl: string): ProjectModelsDataAccessConfig => {
        const serviceBaseUrl = corsaApiUrl.replace(/\/corsaservice$/, '');

        return {
          corsaApiUrl,
          modelSyncHubName: 'ModelsHub',
          modelSyncHubUrl: `${serviceBaseUrl}/model/modelshub`,
        };
      },
      deps: [API_SERVICE_BASE_URI],
    },
    {
      provide: LOGIN_ORCHESTRATION_SKU,
      useValue: 'corsaSku',
    },
    provideWebStorage(webStorageConfig),
    {
      provide: AiAssistantConfig,
      useFactory: (): AiAssistantConfig => ({
        agentId: environment.agenticPlatformAgentId,
        chatUiEnvironment: environment.agenticPlatformEnvironment,
        enableLocalUiTools: environment.agenticPlatformEnableLocalUiTools,
      }),
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  bootstrap: [AppComponent],
})
export class AppModule {}
