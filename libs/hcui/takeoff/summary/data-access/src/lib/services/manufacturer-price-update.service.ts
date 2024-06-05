import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';

import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { ManufacturerPriceUpdate } from '../models/manufacturer-price-update.model';

@Injectable({
  providedIn: 'root',
})
export class ManufacturerPriceUpdateService {

  constructor(
    @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemBaseURI,
    private httpClient: HttpClient  ) {}

  manufacturerPricingUpdate(groupId: string, estimateId: string, acceptMockPriceUpdates: boolean) {
    const headers = new HttpHeaders().set("isMock", acceptMockPriceUpdates.toString());
    return this.httpClient.post<any>(`${this.estimateLineItemBaseURI}/price/applymanufacturerupdates`, {
      groupId,
      estimateId,
    }, { headers });
  }

  updateManufacturerPrices(manufacturerPrices: ManufacturerPriceUpdate[]) {
    return this.httpClient.post<any>(`${this.estimateLineItemBaseURI}/price/updatemanufacturerprices`, manufacturerPrices);
  }

  applyManufacturerPriceUpdates(groupId: string, estimateId: string, requestId: string) {
    return this.httpClient.post<any>(`${this.estimateLineItemBaseURI}/price/applymanufacturerpriceupdates`, {
      groupId,
      estimateId,
      requestId,
    });
  }
}
