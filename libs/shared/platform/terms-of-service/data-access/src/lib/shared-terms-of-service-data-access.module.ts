import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import * as fromTerms from './+state/terms-of-service.reducer';
import { EffectsModule } from '@ngrx/effects';
import { TermsOfServiceEffects } from './+state/terms-of-service.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromTerms.TERMS_FEATURE_KEY, fromTerms.reducer, {
      initialState: fromTerms.initialState
    }),
    EffectsModule.forFeature([TermsOfServiceEffects])
  ]
})
export class SharedTermsOfServiceDataAccessModule {}
