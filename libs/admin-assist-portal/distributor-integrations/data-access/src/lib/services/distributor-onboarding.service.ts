import { Inject, Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { DISTRIBUTOR_ONBOARDING_BASE_URI } from "@hcworkspace/admin-assist-portal/app";
import { Observable } from "rxjs";
import { Integration } from "../models/responses/integration.model";

@Injectable({
  providedIn: 'root',
})
export class DistributorOnboardingService { 
  constructor(@Inject(DISTRIBUTOR_ONBOARDING_BASE_URI) private baseUri: string, private httpClient: HttpClient) {}

  getIntegrations(): Observable<Array<Integration>> {
    return this.httpClient.get<Array<Integration>>(`${this.baseUri}/integrations`);
  }
}