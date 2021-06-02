import { HttpClient, HttpParams } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SharedFeatureConfig } from '../config/shared-feature.config';
import { PriceLaborPayload } from '../models/price-labor-payload';
import { PriceLaborTotalResponse } from '../models/price-labor-total-response';

@Injectable({
  providedIn: 'root',
})
export class PriceLaborService {
  headers = { 'No-Toast-On-Error': 'true' };
  constructor(
    @Inject(SharedFeatureConfig) private sharedFeatureConfig: SharedFeatureConfig,
    private httpClient: HttpClient
  ) {}

  calculateTotalPriceLabor(
    payload: PriceLaborPayload
  ): Observable<PriceLaborTotalResponse> {
    let params = new HttpParams();
    payload.price = payload.price ? payload.price : 0;
    payload.labor = payload.labor ? payload.labor : 0;
    payload.priceLaborUnit = payload.priceLaborUnit ? payload.priceLaborUnit : 1;
    payload.quantity = payload.quantity ? payload.quantity : 0;

    params = params.append('price', payload.price.toString());
    params = params.append('labor', payload.labor.toString());
    params = params.append('quantity', payload.quantity.toString());
    params = params.append('priceLaborUnit', payload.priceLaborUnit.toString());
    params = params.append('discountMultiplier', '1');

    const options = { params: params, headers: this.headers };

    const url = `${this.sharedFeatureConfig.estimateLineItemURI}/calculation/totalpricelabor`;
    return this.httpClient.get<PriceLaborTotalResponse>(url, options);
  }
}
