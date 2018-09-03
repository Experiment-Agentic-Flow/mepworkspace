import { Injectable } from '@angular/core';
import { Estimate } from '../+state/estimates.reducer';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class RestEstimateService {

  constructor(private httpClient: HttpClient) { }

  getEstimates(): Observable<Estimate[]> {
    return this.httpClient.get<Estimate[]>('http://localhost:49791/estimates/example/listall');
  }

  createEstimate(estimate: Estimate): Observable<Estimate> {
   return this.httpClient.post<Estimate>('http://localhost:49791/estimates/example',estimate);
  }

}
