import { bootstrapApplication, BrowserModule } from '@angular/platform-browser';
import { HTTP_INTERCEPTORS, HttpClientModule, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { provideRouter, RouterModule } from '@angular/router';
import { provideStore, StoreModule } from '@ngrx/store';
import { EffectsModule, provideEffects } from '@ngrx/effects';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { provideTransloco, TranslocoModule } from '@jsverse/transloco';
import { AppComponent } from './app/app.component';
import { appRoutes } from './app/app.routes'; // Import routes
import { TranslocoHttpLoader, getTranslocoConfig } from './app/transloco-root.module';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import * as env from './environments/environment';
import { metaReducers, reducers } from './app/+state/app.reducer';
import { LoginOrchestrationEffects } from './app/+state/login-orchestration/login-orchestration.effects';
import {
  MepAuthenticateEffects,
  SharedMepAuthenticateDataAccessModule,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MepChatBotEffects } from 'libs/shared/platform/mep-chat-bot/data-access/src/lib/+state/mep-chat-bot.effects';
import { mepChatBotDataAccessConfig } from './app/module-configs/mep-chat-bot-data-access.config';
import { mepAuthenticateDataAccessConfig } from './app/module-configs/mep-authenticate-data-access.config';
import { HttpInterceptService } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SharedMepChatBotDataAccessModule } from '@hcworkspace/shared-platform-mep-chat-bot-data-access';
import { importProvidersFrom, provideZoneChangeDetection } from '@angular/core';

import { SharedMepChatBotFeatureModule } from '@hcworkspace/shared-platform-mep-chat-bot-feature';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { environment } from './environments/environment';
import { CommonModule } from '@angular/common';
import { LoginOrchestrationStateService } from './app/module-services/login-ochestration-state.service';

bootstrapApplication(AppComponent, {
  providers: [
    provideZoneChangeDetection(),
    provideHttpClient(withInterceptorsFromDi()), // Replaces HttpClientModule
    importProvidersFrom(
      BrowserModule,
      HttpClientModule,
      CommonModule,
      RouterModule.forRoot(appRoutes, {}),
      TranslocoModule,
      TranslocoLocaleModule,
      StoreModule.forRoot(reducers, {
        metaReducers,
        runtimeChecks: {
          strictStateImmutability: true,
          strictActionImmutability: true,
          strictStateSerializability: false,
          strictActionSerializability: false,
        },
      }),
      EffectsModule.forRoot([LoginOrchestrationEffects, MepAuthenticateEffects, MepChatBotEffects]),
      SharedMepChatBotDataAccessModule.forRoot(mepChatBotDataAccessConfig),
      SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
      SharedMepChatBotFeatureModule,
      SharedUserInterfaceMepSpinnerModule,
      SharedUserInterfaceMepSliderPanelModule,
      LoginOrchestrationStateService
    ),
    {
      provide: ENVIRONMENT_TYPE,
      useFactory: () => environment.type,
    },
    {
      provide: ENVIRONMENT_REGION,
      useFactory: () => environment.region,
    },
    provideTransloco({
      config: getTranslocoConfig(),
      loader: TranslocoHttpLoader,
    }),
    provideTranslocoLocale(),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpInterceptService,
      multi: true,
    },
  ],
}).catch((err) => console.error(err));
