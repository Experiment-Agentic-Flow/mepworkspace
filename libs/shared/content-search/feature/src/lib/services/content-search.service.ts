import { Injectable } from '@angular/core';
import { ContentProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { ComponentRegistrationService } from './component-registration.service';
import { SearchBarComponent, ResultsGridComponent } from '@hcworkspace/shared/content-search/ui';
import { ContentPanelComponentKey } from '../components/content-panels/content-panel-component-keys';
import { ContentProviderConfig } from '../models/content-provider-config';
import { ContentSearchOptions } from '../models/content-search-options';
import { EventPublisherService } from './event-publisher.service';
import { Observable } from 'rxjs';
import { ContentSearchEventKeys } from '../models/content-search-event-keys';

/**
 * Service that provides all interactions with Content Search
 * */
@Injectable({ providedIn: 'root' })
export class ContentSearchService {
  private defaultSelected = false;
  private contentSearchOptions = new ContentSearchOptions();
  
  /**
   * Options to customize the look and functionality of content search.
   * 
   * All options will be defaulted when the component is destroyed.
   **/
  get options() {
    return this.contentSearchOptions;
  }

  /**
   * Events that are published by content search. 
   * 
   * All streams will be completed when the component is destroyed resulting in any subscribers being automatically unsubscribed.
   **/
  get events() {
    const eventService = this.eventPublisherService;
    return {
      get searchItemAdded$(): Observable<any> {
        return eventService.getEventObservable(ContentSearchEventKeys.actions.addSearchItem);
      },
      get createNewItem$(): Observable<any> {
        return eventService.getEventObservable(ContentSearchEventKeys.actions.createNewItem);
      }
    }
  }
 
  constructor(
    private eventPublisherService: EventPublisherService,
    private contentProviderFacade: ContentProviderFacade,
    private componentRegistrationService: ComponentRegistrationService) {
  }

  /**
   * Register search providers that should be available to content search to perform searches against.
   **/
  addContentProvider(providerConfig: ContentProviderConfig): void {
    if (!providerConfig) { throw new Error('Invalid provider configuration'); }
    if (!providerConfig.providerName) { throw new Error('Invalid provider configuration. A name for the provider must be specified'); }
    if (!providerConfig.searchProvider) { throw new Error('Invalid provider configuration. No search provider'); }
    if (providerConfig.searchProvider.paginationMode === 'client' && !providerConfig.searchProvider.runSearchQuery) { 
      throw new Error('Invalid provider configuration. A client provider must be specified'); 
    }
    if (providerConfig.searchProvider.paginationMode === 'server' && !providerConfig.searchProvider.runPagedSearchQuery) { 
      throw new Error('Invalid provider configuration. A paged provider must be specified'); 
    }

    const providerId = this.contentProviderFacade.addContentProvider(providerConfig.providerName, providerConfig.searchProvider);

    this.componentRegistrationService.registerComponent(
      providerId,
      ContentPanelComponentKey.searchBar,
      providerConfig.components.searchComponent.componentOverride || SearchBarComponent
    );

    this.componentRegistrationService.registerComponent(
      providerId,
      ContentPanelComponentKey.filter,
      providerConfig.components.searchComponent.componentOverride || SearchBarComponent
    );

    this.componentRegistrationService.registerComponent(
      providerId,
      ContentPanelComponentKey.searchResults,
      providerConfig.components.resultsComponent.componentOverride || ResultsGridComponent,
      providerConfig.components.resultsComponent.componentConfig
    );

    // First content added is selected by default.
    if (!this.defaultSelected) {
      this.contentProviderFacade.selectContentProvider(providerId);
      this.defaultSelected = true;
    }
  }

  /**
   * Resets content search options to their defaults. 
   * 
   * This will happen automatically when the component is detsroyed.
  */
  resetContentSearchOptions() {
    this.contentSearchOptions = new ContentSearchOptions();
  }
}
