import { Injectable } from "@angular/core";
import { DistributorOnboardingState } from "./distributor-onboarding.reducer";
import { Store } from "@ngrx/store";
import { Actions, ofType } from "@ngrx/effects";
import { distributorOnboardingQuery } from "./distributor-onboarding.selectors";
import { 
  AddComment, 
  DistributorOnboardingActionTypes, 
  GenerateIntegrationsReport, 
  GenerateIntegrationsReportSuccess, 
  LoadIntegrationDetails, 
  LoadIntegrations, 
  ModifyComment 
} from "./distributor-onboarding.actions";
import { GenerateReport } from "../models/requests/generate-report.model";
import { map, Observable } from "rxjs";
import { CreateComment } from "../models/requests/create-comment.model";
import { UpdateComment } from "../models/requests/update-comment.model";

@Injectable({
  providedIn: 'root',
})
export class DistributorOnboardingFacade {
  integrations$ = this.store.select(distributorOnboardingQuery.getIntegrations);
  integrationDetails$ = this.store.select(distributorOnboardingQuery.getIntegrationDetails);
  integrationsReport$ = this.actions$.pipe(
    ofType(DistributorOnboardingActionTypes.GenerateIntegrationsReportSuccess), 
    map((action: GenerateIntegrationsReportSuccess) => action.report)
  );
  
  isAddCommentSuccess$ = this.actions$.pipe(ofType(DistributorOnboardingActionTypes.AddCommentSuccess)) as Observable<void>;
  isAddCommentFailure$ = this.actions$.pipe(ofType(DistributorOnboardingActionTypes.AddCommentFailure)) as Observable<void>;
  isModifyCommentSuccess$ = this.actions$.pipe(ofType(DistributorOnboardingActionTypes.ModifyCommentSuccess)) as Observable<void>;
  isModifyCommentFailure$ = this.actions$.pipe(ofType(DistributorOnboardingActionTypes.ModifyCommentFailure)) as Observable<void>;
  isLoadIntegrationsFailure$ = this.actions$.pipe(ofType(DistributorOnboardingActionTypes.LoadIntegrationsFailure)) as Observable<void>;
  isLoadIntegrationDetailsFailure$ = this.actions$.pipe(ofType(DistributorOnboardingActionTypes.LoadIntegrationDetailsFailure)) as Observable<void>;
  isGenerateIntegrationsReportFailure$ = this.actions$.pipe(ofType(DistributorOnboardingActionTypes.GenerateIntegrationsReportFailure)) as Observable<void>;

  constructor(private store: Store<{ state: DistributorOnboardingState }>, private actions$: Actions) {}

  createComment(request: CreateComment) {
    this.store.dispatch(new AddComment(request));
  }

  updateComment(commentId: string, request: Array<UpdateComment>) {
    this.store.dispatch(new ModifyComment(commentId, request));
  }

  getIntegrations() {
    this.store.dispatch(new LoadIntegrations());
  }

  getIntegrationDetails(integrationId: string) {
    this.store.dispatch(new LoadIntegrationDetails(integrationId));
  }

  generateIntegrationsReport(request: GenerateReport) {
    this.store.dispatch(new GenerateIntegrationsReport(request));
  }
}