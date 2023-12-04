import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';

@Injectable({
  providedIn: 'root',
})
export class CustomItemValidationService {
  constructor(
    @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemBaseURI,
    private httpClient: HttpClient
  ) {}

  customItemExists(itemId: string, estimateId: string, itemDescription: string, sizeString: string) {
    const encodedDescription = encodeURIComponent(itemDescription);
    return this.httpClient.get(
      `${this.estimateLineItemBaseURI}/customlineitem/records/exists` +
        `?itemId=${itemId}` +
        `&estimateId=${estimateId}` +
        `&itemDescription=${encodedDescription}` +
        `&sizeString=${sizeString}`
    );
  }
}
