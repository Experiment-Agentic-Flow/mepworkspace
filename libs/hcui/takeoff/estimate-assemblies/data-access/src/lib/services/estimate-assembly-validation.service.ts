import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';

@Injectable({
  providedIn: 'root',
})
export class EstimateAssemblyValidationService {
  constructor(
    @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemBaseURI,    
    private httpClient: HttpClient
  ) {}

  estimateAssemblyExists(itemId: string, estimateId: string, itemDescription: string) {
    const encodedDescription = encodeURIComponent(itemDescription);
    return this.httpClient.get(
      `${this.estimateLineItemBaseURI}/v2/assemblylineitem/records/exists` +
        `?itemId=${itemId}` +
        `&estimateId=${estimateId}` +
        `&itemDescription=${encodedDescription}`
    );
  }
}
