import { Inject, Injectable } from "@angular/core";
import { ADMIN_ASSIST_BASE_URI } from "./token";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { UserProfile } from "../models/user-profile.model";
import { DistributorsSummary } from "../models/distributors-summary.model";

@Injectable({
  providedIn: 'root',
})
export class AdminAssistService {
  constructor(@Inject(ADMIN_ASSIST_BASE_URI) private baseUri: string, private httpClient: HttpClient) {}

  getInternalMe(): Observable<UserProfile> {
    return this.httpClient.get<UserProfile>(`${this.baseUri}/Users/Internal/Me`);
  }

  getDistributorsSummary(): Observable<DistributorsSummary> {
    return this.httpClient.get<DistributorsSummary>(`${this.baseUri}/Distributors/Summary`);
  }
}