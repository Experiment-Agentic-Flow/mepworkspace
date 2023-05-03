import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CustomItemsConfig } from '../config/custom-items.config';

@Injectable({
  providedIn: 'root',
})
export class CustomItemValidationService {
  constructor(
    @Inject(CustomItemsConfig) private customItemsConfig: CustomItemsConfig,
    private httpClient: HttpClient
  ) {}

  customItemExists(itemId: string, estimateId: string, itemDescription: string, sizeString: string) {
    const encodedDescription = encodeURIComponent(itemDescription);
    return this.httpClient.get(
      `${this.customItemsConfig.estimateLineItemURI}/customlineitem/records/exists` +
        `?itemId=${itemId}` +
        `&estimateId=${estimateId}` +
        `&itemDescription=${encodedDescription}` +
        `&sizeString=${sizeString}`
    );
  }
}
