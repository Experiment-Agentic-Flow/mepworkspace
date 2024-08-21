import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class TypicalItemValidationService {
  constructor(
    @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemURI: string,
    private httpClient: HttpClient
  ) {}

  typicalsItemExists(typicalData: { estimateId: string; name: string }): Observable<any> {
    return this.httpClient.get(
      `${this.estimateLineItemURI}/typicals/records/exists` +
        `?name=${typicalData.name}` +
        `&estimateId=${typicalData.estimateId}`
    );
  }
}
