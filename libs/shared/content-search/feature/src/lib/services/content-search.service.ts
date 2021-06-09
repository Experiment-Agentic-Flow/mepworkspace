import { Injectable } from '@angular/core';
import { ComponentRegistrationService } from './component-registration.service';
import {
  SearchBarComponent,
  SearchFilterComponent,
  SearchBreadcrumbComponent,
  ResultsGridComponent,
} from '@hcworkspace/shared/content-search/ui';
import { ContentPanelComponentKey } from '../components/content-panels/content-panel-component-keys';
import { ContentSearchProviderConfig } from '../models/content-search-provider-config';
import { EventPublisherService } from './event-publisher.service';
import { Observable } from 'rxjs';
import { ContentSearchConfigurationService } from './content-search-configuration.service';
import { first, map, take } from 'rxjs/operators';
import { ItemAddedEvent } from '../models/events/item-added-event';
import { ContentSearchEventKeys } from '../models/events/content-search-event-keys';
import { SearchProviderFacade } from '@hcworkspace/shared/content-search/data-access';

/**
 * Service that provides all interactions with Content Search
 * */
@Injectable({ providedIn: 'root' })
export class ContentSearchService {
  /**
   * Options to customize the look and functionality of content search. 
   * 
   * These options will be used during initialization only.
   *
   * All options will be defaulted when the component is destroyed.
   **/
  get options() {
    return this.configurationService.options;
  }

  /**
   * Events that are published by content search.
   *
   * All streams will be completed when the component is destroyed resulting in any subscribers being automatically unsubscribed.
   **/
  get events() {
    const eventService = this.eventPublisherService;
    return {
      get searchItemAdded$(): Observable<ItemAddedEvent> {
        return eventService.getEventObservable(ContentSearchEventKeys.actions.addSearchItem);
      },
      get createNewItem$(): Observable<any> {
        return eventService.getEventObservable(ContentSearchEventKeys.actions.createNewItem);
      },
    };
  }

  constructor(
    private eventPublisherService: EventPublisherService,
    private searchProviderFacade: SearchProviderFacade,
    private componentRegistrationService: ComponentRegistrationService,
    private configurationService: ContentSearchConfigurationService
  ) {}

  /**
 * Register search providers that can will be content sources for search queries
 **/
  addSearchProviders(searchProviderConfigs: ContentSearchProviderConfig[]) {
    if(!searchProviderConfigs || searchProviderConfigs.length === 0 ) { throw new Error('Missing provider configuration: At least one provider must be specified') }
    this.searchProviderFacade.removeSearchProviders();
    
    let defaultSelectedProviderId;
    searchProviderConfigs.forEach((provider, index) => {
      let providerId: string = this.addSearchProvider(provider);
      if (index === 0 || provider.providerKey === this.options.selectedProviderKey) {
        defaultSelectedProviderId = providerId;
      }
    });

    this.searchProviderFacade.selectSearchProvider(defaultSelectedProviderId);
  }

 
  private addSearchProvider(searchProviderConfig: ContentSearchProviderConfig): string {
    this.configurationService.validateProviderConfig(searchProviderConfig);

    const providerId = this.searchProviderFacade.addSearchProvider(
      searchProviderConfig.providerName,
      searchProviderConfig.providerKey,
      searchProviderConfig.searchAdapter
    );

    this.componentRegistrationService.registerComponent(
      providerId,
      ContentPanelComponentKey.searchBar,
      searchProviderConfig.components.searchComponent?.componentOverride || SearchBarComponent
    );

    this.componentRegistrationService.registerComponent(
      providerId,
      ContentPanelComponentKey.searchFilter,
      searchProviderConfig.components.filterComponent?.componentOverride || SearchFilterComponent
    );

    this.componentRegistrationService.registerComponent(
      providerId,
      ContentPanelComponentKey.searchBreadcrumb,
      searchProviderConfig.components.breadcrumbComponent?.componentOverride || SearchBreadcrumbComponent
    );

    this.componentRegistrationService.registerComponent(
      providerId,
      ContentPanelComponentKey.searchResults,
      searchProviderConfig.components.resultsComponent.componentOverride || ResultsGridComponent,
      searchProviderConfig.components.resultsComponent.componentConfig
    );

    return providerId;
  }
}
