import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import * as fromTerms from './+state/terms-of-service.reducer';
import { EffectsModule } from '@ngrx/effects';
import { TermsOfServiceEffects } from './+state/terms-of-service.effects';
import { TermsConfig } from './config/termsConfig';
import { TermsOfServiceFacade } from './+state/terms-of-service.facade';
import { TermsService } from './services/terms.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromTerms.TERMS_FEATURE_KEY, fromTerms.reducer, {
      initialState: fromTerms.initialState
    }),
    EffectsModule.forFeature([TermsOfServiceEffects])
  ],
  providers: [TermsOfServiceFacade, TermsService]
})
export class SharedTermsOfServiceDataAccessModule {
  static forRoot(config: TermsConfig): ModuleWithProviders {
    return {
      ngModule: SharedTermsOfServiceDataAccessModule,
      providers: [{ provide: TermsConfig, useValue: config }]
    };
  }
}
