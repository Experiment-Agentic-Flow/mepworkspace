import { Injectable } from "@angular/core";
import { ContentProviderConfig } from "../models/content-provider-config";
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

  validateProviderConfig(providerConfig: ContentProviderConfig) {
    if (!providerConfig) { throw new Error('Invalid provider configuration'); }
    if (!providerConfig.providerName) { throw new Error('Invalid provider configuration. A name for the provider must be specified'); }
    if (!providerConfig.searchProvider) { throw new Error('Invalid provider configuration. No search provider'); }
    if (providerConfig.searchProvider.paginationMode === 'client' && !providerConfig.searchProvider.runSearchQuery) {
      throw new Error('Invalid provider configuration. A client provider must be specified');
    }
    if (providerConfig.searchProvider.paginationMode === 'server' && !providerConfig.searchProvider.runPagedSearchQuery) {
      throw new Error('Invalid provider configuration. A paged provider must be specified');
    }
    if (this.contentSearchOptions.showFilterPanel && !providerConfig.components.filterComponent) {
      throw new Error('Filter option is true, but filtering is not supported by provider');
    }
  }

  /**
   * Resets content search options to their defaults. 
   * 
   * This will happen automatically when the component is destroyed.
  */
  resetContentSearchOptions() {
    this.contentSearchOptions = new ContentSearchOptions();
  }
}
