import { Estimate, DuplicateEstimateViewModel } from '../models/index';
import { EstimatesConfig } from '../config/estimatesConfig';
import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';

@Injectable({
  providedIn: 'root',
})
export class EstimateDataService {
  headers = { headers: { 'No-Toast-On-Error': 'true' } };

  constructor(@Inject(EstimatesConfig) private env: EstimatesConfig, private httpClient: HttpClient) {}

  getEstimates(): Observable<Estimate[]> {
    return this.httpClient.get<Estimate[]>(this.env.estimateDataURI + '/list');
  }

  createEstimate(estimate: Estimate): Observable<Estimate> {
    return this.httpClient.post<Estimate>(this.env.estimateDataURI, estimate, this.headers);
  }

  deleteEstimate(estimateId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.env.estimateDataURI + '/' + estimateId, this.headers);
  }

  deleteAllEstimatesForProject(projectId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.env.estimateDataURI + '/projects/' + projectId, this.headers);
  }

  updateEstimate(estimate: Estimate): Observable<Estimate> {
    return this.httpClient.put<Estimate>(this.env.estimateDataURI, estimate, this.headers);
  }

  duplicateEstimate(estimate: DuplicateEstimateViewModel): Observable<Estimate> {
    return this.httpClient.post<Estimate>(this.env.estimateDataURI + '/duplicate', estimate);
  }
}
