import { NgModule } from '@angular/core';

import { AppComponent } from './app.component';
import { RouterModule } from '@angular/router';


import {
  HttpInterceptService,
  MepAuthenticateEffects,
  SharedMepAuthenticateDataAccessModule
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AppRoutingModule } from './app-routing.module';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { TranslocoModule, provideTransloco } from '@jsverse/transloco';
import { TranslocoHttpLoader, getTranslocoConfig } from './transloco-root.module';
import { ENVIRONMENT_REGION, ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import * as env from '../environments/environment';
import { MepChatBotEffects } from "libs/shared/platform/mep-chat-bot/data-access/src/lib/+state/mep-chat-bot.effects";
import { SharedMepChatBotDataAccessModule } from "@hcworkspace/shared-platform-mep-chat-bot-data-access";
import { SharedMepChatBotFeatureModule } from "@hcworkspace/shared-platform-mep-chat-bot-feature";
import { mepChatBotDataAccessConfig } from "./module-configs/mep-chat-bot-data-access.config";
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { EffectsModule } from '@ngrx/effects';
import { BrowserModule } from '@angular/platform-browser';
import { StoreModule } from '@ngrx/store';
import { metaReducers, reducers } from './+state/app.reducer';
import { LoginOrchestrationEffects } from './+state/login-orchestration/login-orchestration.effects';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { LoginOrchestrationStateService } from './module-services/login-ochestration-state.service';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    RouterModule,
    HttpClientModule,
    AppRoutingModule,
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
    EffectsModule.forRoot([LoginOrchestrationEffects,MepAuthenticateEffects, 
      MepChatBotEffects
    ]),
    SharedMepChatBotDataAccessModule.forRoot(mepChatBotDataAccessConfig),
    SharedMepAuthenticateDataAccessModule.forRoot(mepAuthenticateDataAccessConfig),
    SharedMepChatBotFeatureModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedUserInterfaceMepSliderPanelModule,
  ],
  providers: [
    {
      provide: ENVIRONMENT_TYPE,
      useFactory: () => env.environment.type,
    },
    {
      provide: ENVIRONMENT_REGION,
      useFactory: () => env.environment.region,
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpInterceptService,
      multi: true,
    },
    provideTransloco({
      config: getTranslocoConfig(),
      loader: TranslocoHttpLoader,
    }),
    provideTranslocoLocale()
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
