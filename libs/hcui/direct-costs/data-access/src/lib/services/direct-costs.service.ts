import { HttpClient } from '@angular/common/http';
import DataSource from 'devextreme/data/data_source';
import { Inject, Injectable } from '@angular/core';
import { DirectCostsConfig } from '../config/direct-costs.config';
import { Observable, of } from 'rxjs';
import { DirectCost } from '../models/direct-cost';
import { catchError } from 'rxjs/operators';
import { TotalCost } from '../models/total-cost';

@Injectable({
  providedIn: 'root',
})
export class DirectCostsService {
  headers = { headers: { 'No-Toast-On-Error': 'true' } };

  constructor(@Inject(DirectCostsConfig) private directCostConfig: DirectCostsConfig, private httpClient: HttpClient) {}

  getDirectCosts(contractId: string): Observable<DirectCost[]> {
    return this.httpClient
      .get<DirectCost[]>(
        `${this.directCostConfig.directCostURI}/directcosts/records?contractId=${contractId}`,
        this.headers
      );
  }

  saveDirectCost(directCost: DirectCost): Observable<DirectCost> {
    return this.httpClient.post<DirectCost>(
      `${this.directCostConfig.directCostURI}/directcosts/`,
      directCost,
    );
  }

  getTotalCost(quantity: number, cost: number) : Observable<TotalCost> {
    return this.httpClient.get<TotalCost>(
      `${this.directCostConfig.directCostURI}/calculation/totalCost?quantity=${quantity}&cost=${cost}`,
      this.headers,
    );
  }
}
