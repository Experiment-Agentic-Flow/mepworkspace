import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { MockProviderModule } from '../mock-provider.module';
import { MockProviderAdapter } from '../adapters/mock-provider.adapter';

@Injectable({providedIn: MockProviderModule})
export class MockProviderConfig extends ContentProviderConfig {
  constructor(providerAdapter: MockProviderAdapter) {
    super();
    this.providerName = 'Mock Provider'
    this.searchProvider = providerAdapter
    this.components.resultsComponent.params = {
      columnDefinitions: [],
    }
  }
}