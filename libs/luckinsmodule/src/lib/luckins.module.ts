import { HttpinterceptService } from '@hcworkspace/persist';
import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LuckinsHttpInterceptService } from './interceptors/luckins-http-intercept.service';
import { HTTP_LUCKINS_INTERCEPTORS, LuckinsHttpClientService } from './httpclient/luckins-http-client.service';
import { LuckinsConfig } from './config/luckins.config';
import { LuckinsFacade } from './+state/luckins.facade';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import * as fromLuckins from './+state/luckins.reducer';
import { LuckinsEffects } from './+state/luckins.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromLuckins.LUCKINS_FEATURE_KEY, fromLuckins.luckinsReducer, {
      initialState: fromLuckins.initialState
    }),
    EffectsModule.forFeature([LuckinsEffects])
  ],
  providers: [
    {
      provide: HTTP_LUCKINS_INTERCEPTORS,
      useClass: HttpinterceptService,
      multi: true
    },
    {
      provide: HTTP_LUCKINS_INTERCEPTORS,
      useClass: LuckinsHttpInterceptService,
      multi: true
    },
    {
      provide: LuckinsHttpClientService,
      useClass: LuckinsHttpClientService
    },
    LuckinsFacade
  ]
})
export class LuckinsModule {
  static forRoot(config: LuckinsConfig): ModuleWithProviders {
    return {
      ngModule: LuckinsModule,
      providers: [{ provide: LuckinsConfig, useValue: config }]
    };
  }
}

