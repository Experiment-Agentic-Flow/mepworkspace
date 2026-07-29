import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { DISTRIBUTOR_ONBOARDING_BASE_URI } from '@hcworkspace/admin-assist-portal/app';
import { Observable } from 'rxjs';
import { Integration } from '../models/responses/integration.model';
import { GenerateReport } from '../models/requests/generate-report.model';
import { Report } from '../models/responses/report.model';
import { IntegrationDetails } from '../models/responses/integration-details.model';
import { CreateComment } from '../models/requests/create-comment.model';
import { CommentCreated } from '../models/responses/comment-created.model';
import { PatchOperation } from '../models/requests/patch-operation.model';
import { Activity } from '../models/responses/activity.model';
import { CreateTransition } from '../models/requests/create-transition.model';
import { TransitionCreated } from '../models/responses/transition-created.model';
import { TransitionStepCreated } from '../models/responses/transition-step-created.model';
import { CreateTransitionStep } from '../models/requests/create-transition-step.model';

@Injectable({
  providedIn: 'root',
})
export class DistributorOnboardingService {
  constructor(
    @Inject(DISTRIBUTOR_ONBOARDING_BASE_URI) private baseUri: string,
    private httpClient: HttpClient
  ) {}

  createComment(request: CreateComment): Observable<CommentCreated> {
    return this.httpClient.post<CommentCreated>(`${this.baseUri}/comments`, request);
  }

  createTransition(request: CreateTransition): Observable<TransitionCreated> {
    return this.httpClient.post<TransitionCreated>(`${this.baseUri}/transitions`, request);
  }

  createTransitionStep(request: CreateTransitionStep): Observable<TransitionStepCreated> {
    return this.httpClient.post<TransitionStepCreated>(`${this.baseUri}/transitionSteps`, request);
  }

  updateComment(commentId: string, request: Array<PatchOperation>): Observable<HttpResponse<void>> {
    return this.httpClient.patch<void>(`${this.baseUri}/comments/${commentId}`, request, { observe: 'response' });
  }

  updateTransition(transitionId: string, request: Array<PatchOperation>): Observable<HttpResponse<void>> {
    return this.httpClient.patch<void>(`${this.baseUri}/transitions/${transitionId}`, request, { observe: 'response' });
  }

  updateTransitionStep(transitionStepId: string, request: Array<PatchOperation>): Observable<HttpResponse<void>> {
    return this.httpClient.patch<void>(`${this.baseUri}/transitionSteps/${transitionStepId}`, request, {
      observe: 'response',
    });
  }

  getIntegrations(): Observable<Array<Integration>> {
    return this.httpClient.get<Array<Integration>>(`${this.baseUri}/integrations`);
  }

  getIntegrationDetails(integrationId: string): Observable<IntegrationDetails> {
    return this.httpClient.get<IntegrationDetails>(`${this.baseUri}/integrations/${integrationId}`);
  }

  getActivities(integrationId: string): Observable<Array<Activity>> {
    return this.httpClient.get<Array<Activity>>(`${this.baseUri}/activities/${integrationId}`);
  }

  generateIntegrationsReport(request?: GenerateReport): Observable<Array<Report>> {
    return this.httpClient.post<Array<Report>>(`${this.baseUri}/integrations/report`, request);
  }
}
