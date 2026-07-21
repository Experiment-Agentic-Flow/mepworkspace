import { Inject, Injectable } from '@angular/core';
import { DISTRIBUTOR_ONBOARDING_BASE_URI } from './token';
import { HttpClient } from '@angular/common/http';
import { CreateIntegration } from '../models/distributor-onboarding-service/requests/create-integration.model';
import { IntegrationCreated } from '../models/distributor-onboarding-service/responses/integration-created.model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class DistributorOnboardingService {
  constructor(
    @Inject(DISTRIBUTOR_ONBOARDING_BASE_URI) private baseUri: string,
    private httpClient: HttpClient
  ) {}

  createIntegration(request: CreateIntegration): Observable<IntegrationCreated> {
    return this.httpClient.post<IntegrationCreated>(`${this.baseUri}/integrations`, request);
  }
}
