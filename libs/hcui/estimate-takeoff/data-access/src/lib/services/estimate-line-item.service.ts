import { Observable } from 'rxjs';
import { Inject, Injectable } from '@angular/core';
import { EstimateLineItem } from '../models/estimate-line-item';
import { EstimateTakeoffConfig } from '../config/estimate-takeoff.config';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class EstimateLineItemService {
  headers = { headers: { 'No-Toast-On-Error': 'true' } };
  constructor(
    @Inject(EstimateTakeoffConfig) private takeoffConfig: EstimateTakeoffConfig,
    private httpClient: HttpClient
  ) {}

  addItem(estimateItem: EstimateLineItem): Observable<EstimateLineItem> {
    debugger;
    return this.httpClient.post<EstimateLineItem>(this.takeoffConfig.estimateLineItemURI, estimateItem, this.headers);
  }
}
