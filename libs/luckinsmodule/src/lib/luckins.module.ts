import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LuckinsFacade } from './+state/luckins.facade';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import * as fromLuckins from './+state/luckins.reducer';
import { LuckinsEffects } from './+state/luckins.effects';
import { SharedContentProvidersLuckinsDataAccessModule } from '@hcworkspace/shared/content-providers/luckins/data-access';
import { LuckinsPriceUpdateConfig } from './config/luckins-price-update.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromLuckins.LUCKINS_FEATURE_KEY, fromLuckins.reducer, {
      initialState: fromLuckins.initialState
    }),
    EffectsModule.forFeature([LuckinsEffects]),
    SharedContentProvidersLuckinsDataAccessModule
  ],
  providers: [
    LuckinsFacade
  ]
})
export class LuckinsModule {
  static forRoot(config: LuckinsPriceUpdateConfig): ModuleWithProviders {
    return {
      ngModule: LuckinsModule,
      providers: [{ provide: LuckinsPriceUpdateConfig, useValue: config }]
    };
  }
}

