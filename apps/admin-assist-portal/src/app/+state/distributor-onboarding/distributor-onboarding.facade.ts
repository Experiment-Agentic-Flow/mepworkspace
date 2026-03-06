import { Injectable } from "@angular/core";
import { CreateIntegration, DistributorOnboardingActionTypes } from "./distributor-onboarding.actions";
import { Actions, ofType } from "@ngrx/effects";
import { Store } from "@ngrx/store";
import { DistributorOnboardingState } from "./distributor-onboarding.reducer";
import { CreateIntegration as CreateIntegrationRequest } from "../../models/distributor-onboarding-service/requests/create-integration.model";

@Injectable({
  providedIn: 'root',
})
export class DistributorOnboardingFacade {
  isCreateIntegrationFailure$ = this.actions$.pipe(ofType(DistributorOnboardingActionTypes.CreateIntegrationFailure));
  isCreateIntegrationSuccess$ = this.actions$.pipe(ofType(DistributorOnboardingActionTypes.CreateIntegrationSuccess));

  constructor(private store: Store<{ state: DistributorOnboardingState }>, private actions$: Actions) {}

  createIntegration(request: CreateIntegrationRequest) {
    this.store.dispatch(new CreateIntegration(request));
  }
}