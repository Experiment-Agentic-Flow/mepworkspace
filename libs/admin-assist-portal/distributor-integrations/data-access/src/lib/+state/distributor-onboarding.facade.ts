import { Injectable } from "@angular/core";
import { DistributorOnboardingState } from "./distributor-onboarding.reducer";
import { Store } from "@ngrx/store";
import { Actions, ofType } from "@ngrx/effects";
import { distributorOnboardingQuery } from "./distributor-onboarding.selectors";
import { DistributorOnboardingActionTypes, LoadIntegrations } from "./distributor-onboarding.actions";

@Injectable({
  providedIn: 'root',
})
export class DistributorOnboardingFacade {
  integrations$ = this.store.select(distributorOnboardingQuery.getIntegrations);
  isLoadIntegrationsFailure$ = this.actions$.pipe(ofType(DistributorOnboardingActionTypes.LoadIntegrationsFailure));

  constructor(private store: Store<{ state: DistributorOnboardingState }>, private actions$: Actions) {}

  getIntegrations() {
    this.store.dispatch(new LoadIntegrations());
  }
}