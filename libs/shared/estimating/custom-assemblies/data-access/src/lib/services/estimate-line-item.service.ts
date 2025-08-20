import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/shared/estimating/custom-assemblies/tokens';
import { Observable } from 'rxjs';

@Injectable()
export class EstimateLineItemService {
  constructor(
    @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemBaseURI,
    private httpClient: HttpClient
  ) {}

  getTakeOffCount(estimateId: string, itemId: string): Observable<number> {
    return this.httpClient.get<number>(
      `${this.estimateLineItemBaseURI}/v2/estimatelineitem/takeoff-count/${estimateId}/${itemId}`
    );
  }
}
