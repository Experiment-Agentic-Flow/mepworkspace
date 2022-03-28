import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PostEstimateResponse } from '../../../../src/app/profit-ai/models/post-estimate-response';
import { EstimateRequest } from '../../../../src/app/profit-ai/models/estimate-request';
import { ProfitProfileRequest } from '../models/profit-profile-request';

@Injectable({
  providedIn: 'root'
})
export class ProfitEstimationService {

  constructor(public http: HttpClient) { }

  public postEstimate(estimateRequest: EstimateRequest): Observable<PostEstimateResponse> {
    const url = environment.profitEstimationServiceUrl + 'Estimates';
    return this.http.post<PostEstimateResponse>(url, estimateRequest);
  }

  public postProfitProfile(postEstimateResponse: ProfitProfileRequest): Observable<string> {
    const url = environment.profitEstimationServiceUrl + 'ProfitProfiles';
    return this.http.post<string>(url, postEstimateResponse);
  }
}
