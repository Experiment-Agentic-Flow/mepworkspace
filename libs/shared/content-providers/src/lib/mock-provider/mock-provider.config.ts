import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { MockProviderAdapter } from './mock-provider.adapter';
import { Injectable } from '@angular/core';

@Injectable({providedIn: 'root'})
export class MockProviderConfig extends ContentProviderConfig {
  constructor(providerAdapter: MockProviderAdapter) {
    super();
    this.providerName = 'Mock Provider'
    this.searchProvider = providerAdapter
  }
}