import { Injectable } from '@angular/core';
import {
  CreateIntegration,
  DistributorOnboardingActionTypes,
  OpenCreateIntegrationModal,
} from './distributor-onboarding.actions';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { DistributorOnboardingState } from './distributor-onboarding.reducer';
import { CreateIntegration as CreateIntegrationRequest } from '../../models/distributor-onboarding-service/requests/create-integration.model';
import { CompanySummary } from '../../models/admin-assist-service/responses/company-summary.model';

@Injectable({
  providedIn: 'root',
})
export class DistributorOnboardingFacade {
  openCreateIntegrationModal$ = this.actions$.pipe(ofType(DistributorOnboardingActionTypes.OpenCreateIntegrationModal));
  isCreateIntegrationFailure$ = this.actions$.pipe(ofType(DistributorOnboardingActionTypes.CreateIntegrationFailure));
  isCreateIntegrationSuccess$ = this.actions$.pipe(ofType(DistributorOnboardingActionTypes.CreateIntegrationSuccess));

  constructor(
    private store: Store<{ state: DistributorOnboardingState }>,
    private actions$: Actions
  ) {}

  openCreateIntegrationModal(company: CompanySummary) {
    this.store.dispatch(new OpenCreateIntegrationModal(company));
  }

  createIntegration(request: CreateIntegrationRequest) {
    this.store.dispatch(new CreateIntegration(request));
  }
}
