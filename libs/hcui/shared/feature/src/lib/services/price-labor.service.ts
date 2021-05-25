import { HttpClient, HttpParams } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PriceLaborTotalResponse } from '../models/price-labor-total-response';
import { SharedFeatureConfig } from '@hcworkspace/hcui/shared/feature';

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
    price: number,
    labor: number,
    quantity: number,
    priceLaborUnit: number
  ): Observable<PriceLaborTotalResponse> {
    let params = new HttpParams();
    price = price ? price : 0;
    labor = labor ? labor : 0;
    priceLaborUnit = priceLaborUnit ? priceLaborUnit : 0;
    quantity = quantity ? quantity : 0;

    params = params.append('price', price.toString());
    params = params.append('labor', labor.toString());
    params = params.append('quantity', quantity.toString());
    params = params.append('priceLaborUnit', priceLaborUnit.toString());
    params = params.append('discountMultiplier', '1');

    const options = { params: params, headers: this.headers };

    const url = `${this.sharedFeatureConfig.estimateLineItemURI}/calculation/totalpricelabor`;
    return this.httpClient.get<PriceLaborTotalResponse>(url, options);
  }
}
