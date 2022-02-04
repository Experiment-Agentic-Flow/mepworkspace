import { Estimate } from '@hcworkspace/shared/estimates/model';
import { EstimatesConfig } from '../config/estimates.config';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EstimateDataService {
  headers = { headers: {} };
  defaultApplicationId = 'mep';

  constructor(@Inject(EstimatesConfig) private env: EstimatesConfig, private httpClient: HttpClient) {
    this.headers = { headers: { 'No-Toast-On-Error': 'true', 'X-Application': env.applicationId ?? this.defaultApplicationId  } };
  }

  getEstimates(): Observable<Estimate[]> {
    return this.httpClient.get<Estimate[]>(this.env.estimateDataURI + '/list', this.headers);
  }

  getEstimate(id: string): Observable<Estimate> {
    return this.httpClient.get<Estimate>(this.env.estimateDataURI + `/${id}`, this.headers);
  }

  createEstimate(estimate: Estimate): Observable<Estimate> {
    return this.httpClient.post<Estimate>(this.env.estimateDataURI, estimate, this.headers);
  }

  deleteEstimate(estimateId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.env.estimateDataURI + '/' + estimateId, this.headers);
  }

  deleteAllEstimatesForProject(projectId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.env.estimateDataURI + '/project/' + projectId);
  }

  updateEstimate(estimate: Estimate): Observable<Estimate> {
    return this.httpClient.put<Estimate>(this.env.estimateDataURI, estimate, this.headers);
  }
}
