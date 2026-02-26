import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { TermsOfServiceApi } from '../../../api';
import { TermsOfServiceEffects } from './+state/terms-of-service.effects';
import * as fromTerms from './+state/terms-of-service.reducer';
import { TermsOfServiceApiService } from './api-services/terms-of-service-api.services';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromTerms.TERMS_FEATURE_KEY, fromTerms.reducer, {
      initialState: fromTerms.initialState,
    }),
    EffectsModule.forFeature([TermsOfServiceEffects]),
  ],
  providers: [{ provide: TermsOfServiceApi, useExisting: TermsOfServiceApiService }],
})
export class SharedTermsOfServiceDataAccessModule {}
