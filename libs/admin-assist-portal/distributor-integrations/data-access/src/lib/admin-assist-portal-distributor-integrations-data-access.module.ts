import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as reducer from './+state/distributor-onboarding.reducer';
import { DistributorOnboardingFacade } from './+state/distributor-onboarding.facade';
import { AdminAssistPortalConstants } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-constants';
import { DistributorOnboardingEffects } from './+state/distributor-onboarding.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      AdminAssistPortalConstants.DISTRIBUTOR_ONBOARDING_FEATURE_KEY,
      reducer.distributorOnboardingReducer
    ),
    EffectsModule.forFeature([DistributorOnboardingEffects]),
  ],
  providers: [DistributorOnboardingFacade],
})
export class AdminAssistPortalDistributorIntegrationsDataAccessModule {}
