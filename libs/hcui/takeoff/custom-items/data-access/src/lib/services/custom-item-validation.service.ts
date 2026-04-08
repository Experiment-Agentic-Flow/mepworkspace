import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';

@Injectable({
  providedIn: 'root',
})
export class CustomItemValidationService {
  constructor(
    @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemBaseURI,
    private httpClient: HttpClient
  ) {}

  customItemExists(estimateId: string, itemDescription: string, sizeString: string) {
    const encodedDescription = encodeURIComponent(itemDescription);
    return this.httpClient.get(
      `${this.estimateLineItemBaseURI}/v1/${estimateId}/components/exists` +
        `?itemDescription=${encodedDescription}` +
        `&sizeString=${sizeString}` + `&catalog=${Catalog.Custom}`
    );
  }
}
