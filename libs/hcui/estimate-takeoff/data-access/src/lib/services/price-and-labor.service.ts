import { HttpClient, HttpParams } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { EstimateTakeoffConfig } from '../config/estimate-takeoff.config';
import { PriceLaborTotalResponse } from '../models/price-labor-total-response';

@Injectable({
  providedIn: 'root',
})
export class PriceAndLaborService {
  headers = { 'No-Toast-On-Error': 'true' };
  constructor(
    @Inject(EstimateTakeoffConfig) private takeoffConfig: EstimateTakeoffConfig,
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

    const url = `${this.takeoffConfig.estimateLineItemURI}/calculation/totalpricelabor`;
    return this.httpClient.get<PriceLaborTotalResponse>(url, options);
  }
}
