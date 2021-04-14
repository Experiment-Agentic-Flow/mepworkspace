import { Injectable } from "@angular/core";
import { ContentSearchProviderConfig } from "../models/content-search-provider-config";
import { ContentSearchOptions } from "../models/content-search-options";

@Injectable({ providedIn: 'root' })
export class ContentSearchConfigurationService {

  private contentSearchOptions = new ContentSearchOptions();
  public get options() {
    return this.contentSearchOptions;
  }

  constructor() {
    this.contentSearchOptions = new ContentSearchOptions();
  }

  validateProviderConfig(providerConfig: ContentSearchProviderConfig) {
    if (!providerConfig) { throw new Error('Invalid provider configuration. Configuration is not defined'); };
    if (!providerConfig.providerName) { throw new Error('Invalid provider configuration. A name for the provider must be specified'); }
    if (!providerConfig.providerKey) { throw new Error('Invalid provider configuration. A key for the provider must be specified'); }
    if (!providerConfig.searchAdapter) { throw new Error('Invalid provider configuration. No search adapter provided'); }
    if (providerConfig.searchAdapter.paginationMode === 'client' && !providerConfig.searchAdapter.runSearchQuery) {
      throw new Error('Invalid adapter configuration. Adapter implementation missing: runSearchQuery');
    }
    if (providerConfig.searchAdapter.paginationMode === 'server' && !providerConfig.searchAdapter.runPagedSearchQuery) {
      throw new Error('Invalid adapter configuration. Adapter implementation missing: runPagedSearchQuery');
    }
  }

  /**
   * Resets content search options to their defaults. 
   * 
   * Called automatically when the component is destroyed.
  */
  resetContentSearchOptions() {
    this.contentSearchOptions = new ContentSearchOptions();
  }
}
