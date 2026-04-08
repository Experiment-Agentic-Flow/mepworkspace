import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { CUSTOM_ELEMENTS_SCHEMA, Injectable, NgModule, inject, provideAppInitializer } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { firstValueFrom, of, race, take, timer } from 'rxjs';
import { FabuiProjectsDataAccessModule } from '@hcworkspace/fabui-design/projects/data-access';
import { FabuiDataAccessModule } from '@hcworkspace/fabui-design/shared/data-access';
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
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { SharedUserInterfaceMepToastModule } from '@hcworkspace/shared/user-interface/mep-toast';
import { provideTransloco, TranslocoLoader, TranslocoModule, Translation } from '@jsverse/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { Actions, EffectsModule, ofType } from '@ngrx/effects';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { environment } from '../environments/environment';
import { metaReducers, reducers } from './+state/app.reducer';
import { AuthRedirectEffects } from './+state/auth-redirect.effects';
import { FabuiDesignSessionPersistenceEffects } from './+state/fabui-design-session-persistence.effects';
import { AppComponent } from './app.component';
import { appRoutes } from './app.routes';
import { FabuiLayoutComponent } from './layout/fabui-layout.component';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { mepFeatureConfig } from './module-configs/mep-feature.config';
import { navigationConfig } from './module-configs/navigation.config';
import { projectsConfig } from './module-configs/projects.config';
import { FabuiDesignSessionRestoreService } from './module-services/fabui-design-session-restore.service';
import { NavigationStateService } from './module-services/navigation-state.service';
import { UtilsCommonStateService } from './module-services/utils-common-state.service';
import {
  ASSEMBLY_FEATURE_KEY,
  assemblyReducer,
  initialAssemblyState,
  AssemblyEffects,
} from '@hcworkspace/fabui-design/shared/data-access';

// Minimal loader for shared libraries that require Transloco
@Injectable({ providedIn: 'root' })
class EmptyTranslocoLoader implements TranslocoLoader {
  getTranslation() {
    return of({} as Translation);
  }
}

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    HttpClientModule,
    SharedFeatureFlagsDataAccessModule.forRoot(mepFeatureConfig),
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    SharedApplicationNavigationDataAccessModule.forRoot(navigationConfig),
    SharedApplicationNavigationFeatureModule,
    SharedUserInterfaceMepToastModule,
    SharedLegacyUiModule,
    SharedLegacyUtilsCommonModule,
    RouterModule.forRoot(appRoutes),
    StoreModule.forRoot(reducers, { metaReducers }),
    StoreModule.forFeature(PROJECTS_FEATURE_KEY, projectsReducer, { initialState: projectsInitialState }),
    StoreModule.forFeature(ASSEMBLY_FEATURE_KEY, assemblyReducer, { initialState: initialAssemblyState }),
    FabuiDataAccessModule,
    FabuiProjectsDataAccessModule,
    EffectsModule.forRoot([MepAuthenticateEffects, AuthRedirectEffects, FabuiDesignSessionPersistenceEffects, ProjectsEffects, AssemblyEffects]),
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
      const actions$ = inject(Actions);
      const authFacade = inject(MepAuthenticateFacade);
      const sessionRestore = inject(FabuiDesignSessionRestoreService);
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
    { provide: ProjectsConfig, useValue: projectsConfig },
    // Minimal Transloco config required by shared libraries (navigation, legacy-ui)
    provideTransloco({
      config: {
        availableLangs: ['en'],
        defaultLang: 'en',
        fallbackLang: 'en',
        reRenderOnLangChange: false,
        prodMode: true,
      },
      loader: EmptyTranslocoLoader,
    }),
    provideTranslocoLocale(),
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  bootstrap: [AppComponent],
})
export class AppModule {}
