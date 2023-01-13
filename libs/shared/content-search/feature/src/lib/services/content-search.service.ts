import { Injectable } from '@angular/core';
import { ComponentRegistrationService } from './component-registration.service';
import {
  SearchBarComponent,
  SearchFilterComponent,
  SearchBreadcrumbComponent,
  ResultsGridComponent,
  ResultFilterComponent,
  AppliedResultFilterComponent,
  SearchFilterTreeComponent,
} from '@hcworkspace/shared/content-search/ui';
import { ContentPanelComponentKey } from '../components/content-panels/content-panel-component-keys';
import { ContentSearchProviderConfig } from '../models/content-search-provider-config';
import { EventPublisherService } from './event-publisher.service';
import { Observable } from 'rxjs';
import { ContentSearchConfigurationService } from './content-search-configuration.service';
import { ItemAddedEvent } from '../models/events/item-added-event';
import { ContentSearchEventKeys } from '../models/events/content-search-event-keys';
import { SearchFacade, SearchProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { ItemSelectedEvent } from '../models/events/item-selected-event';

/**
 * Service that provides all interactions with Content Search
 * */
@Injectable()
export class ContentSearchService {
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
      get selectedItem$(): Observable<ItemSelectedEvent> {
        return eventService.getEventObservable(ContentSearchEventKeys.actions.selectedItem);
      },
    };
  }

  constructor(
    private eventPublisherService: EventPublisherService,
    private searchProviderFacade: SearchProviderFacade,
    private componentRegistrationService: ComponentRegistrationService,
    private configurationService: ContentSearchConfigurationService,
    private searchFacade: SearchFacade
  ) {}

  /**
   * Register search providers that can will be content sources for search queries
   **/
  addSearchProviders(searchProviderConfigs: ContentSearchProviderConfig[], defaultProviderKey?: string) {
    if (!searchProviderConfigs?.length) {
      throw new Error('Missing provider configuration: At least one provider must be specified');
    }

    let defaultSelectedProviderId;
    searchProviderConfigs.forEach((provider, index) => {
      this.configurationService.validateProviderConfig(provider);
      let providerId: string = this.addSearchProvider(provider);
      if (index === 0 || provider.providerKey === defaultProviderKey) {
        defaultSelectedProviderId = providerId;
      }
    });

    this.searchProviderFacade.selectSearchProvider(defaultSelectedProviderId);
  }

  /**
   * Clears the currently selected item in the search results
   **/
  clearSelectedResults() {
    this.searchFacade.clearSelectedSearchResults();
  }

  private addSearchProvider(searchProviderConfig: ContentSearchProviderConfig): string {
    const providerId = this.searchProviderFacade.addSearchProvider(
      searchProviderConfig.providerName,
      searchProviderConfig.providerKey,
      searchProviderConfig.searchAdapter
    );

    this.componentRegistrationService.registerComponent(
      providerId,
      ContentPanelComponentKey.searchBar,
      searchProviderConfig.components.searchComponent?.componentOverride || SearchBarComponent,
      searchProviderConfig.components.searchComponent?.componentConfig
    );

    this.componentRegistrationService.registerComponent(
      providerId,
      ContentPanelComponentKey.searchFilter,
      searchProviderConfig.components.filterComponent?.componentOverride || SearchFilterTreeComponent
      // searchProviderConfig.components.filterComponent?.componentOverride || SearchFilterComponent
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

    this.componentRegistrationService.registerComponent(
      providerId,
      ContentPanelComponentKey.resultFilter,
      searchProviderConfig.components.resultFilterComponent?.componentOverride || ResultFilterComponent
    );

    this.componentRegistrationService.registerComponent(
      providerId,
      ContentPanelComponentKey.appliedResultFilter,
      searchProviderConfig.components.appliedResultFilterComponent?.componentOverride || AppliedResultFilterComponent,
      searchProviderConfig.components.appliedResultFilterComponent?.componentConfig
    );

    return providerId;
  }
}
