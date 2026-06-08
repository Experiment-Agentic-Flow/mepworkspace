import { Injectable } from "@angular/core";
import { DistributorOnboardingState } from "./distributor-onboarding.reducer";
import { Store } from "@ngrx/store";
import { Actions, ofType } from "@ngrx/effects";
import { distributorOnboardingQuery } from "./distributor-onboarding.selectors";
import { DistributorOnboardingActionTypes, GenerateIntegrationsReport, GenerateIntegrationsReportSuccess, LoadIntegrations } from "./distributor-onboarding.actions";
import { GenerateReport } from "../models/requests/generate-report.model";
import { map, Observable } from "rxjs";

@Injectable({
  providedIn: 'root',
})
export class DistributorOnboardingFacade {
  integrations$ = this.store.select(distributorOnboardingQuery.getIntegrations);
  integrationsReport$ = this.actions$.pipe(
    ofType(DistributorOnboardingActionTypes.GenerateIntegrationsReportSuccess), 
    map((action: GenerateIntegrationsReportSuccess) => action.report)
  );
  
  isLoadIntegrationsFailure$ = this.actions$.pipe(ofType(DistributorOnboardingActionTypes.LoadIntegrationsFailure)) as Observable<void>;
  isGenerateIntegrationsReportFailure$ = this.actions$.pipe(ofType(DistributorOnboardingActionTypes.GenerateIntegrationsReportFailure)) as Observable<void>;

  constructor(private store: Store<{ state: DistributorOnboardingState }>, private actions$: Actions) {}

  getIntegrations() {
    this.store.dispatch(new LoadIntegrations());
  }

  generateIntegrationsReport(request: GenerateReport) {
    this.store.dispatch(new GenerateIntegrationsReport(request));
  }
}