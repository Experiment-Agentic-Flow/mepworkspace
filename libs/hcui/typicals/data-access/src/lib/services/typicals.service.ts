import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';

@Injectable({
  providedIn: 'root',
})
export class TypicalsService {
  constructor(
    @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemURI: string,
    private httpClient: HttpClient
  ) {}

  createTypical(typicalData: { estimateId: string; name: string }): Observable<any> {
    return this.httpClient.post<boolean>(this.estimateLineItemURI + '/typicals', typicalData);
  }

  typicalsItemExists(typicalData: { estimateId: string; name: string }): Observable<any> {
    return this.httpClient.get(
      `${this.estimateLineItemURI}/typicals/records/exists` +
        `?name=${typicalData.name}` +
        `&estimateId=${typicalData.estimateId}`
    );
  }
}
