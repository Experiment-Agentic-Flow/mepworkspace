import { Injectable } from '@angular/core';
import { ContentProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { ComponentRegistrationService } from './component-registration.service';
import {
  SearchBarComponent,
  SearchFilterComponent,
  SearchBreadcrumbComponent,
  ResultsGridComponent
} from '@hcworkspace/shared/content-search/ui';
import { ContentPanelComponentKey } from '../components/content-panels/content-panel-component-keys';
import { ContentSearchProviderConfig } from '../models/content-search-provider-config';
import { EventPublisherService } from './event-publisher.service';
import { combineLatest, Observable } from 'rxjs';
import { ContentSearchEventKeys } from '../models/content-search-event-keys';
import { ContentSearchConfigurationService } from './content-search-configuration.service';
import { map, take } from 'rxjs/operators';
import { ItemAddedEvent } from '../models/events/item-added-event';

/**
 * Service that provides all interactions with Content Search
 * */
@Injectable({ providedIn: 'root' })
export class ContentSearchService {
  private defaultSelected = false;
  /**
   * Options to customize the look and functionality of content search.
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
      }
    };
  }

  constructor(
    private eventPublisherService: EventPublisherService,
    private contentProviderFacade: ContentProviderFacade,
    private componentRegistrationService: ComponentRegistrationService,
    private configurationService: ContentSearchConfigurationService
  ) {}

  addSearchProviders(searchProviderConfigs: ContentSearchProviderConfig[]) {
    this.defaultSelected = false;
    this.contentProviderFacade.removeContentProviders();
    searchProviderConfigs.forEach(provider => this.addSearchProvider(provider));
  }
  /**
   * Register search providers that should be available to content search to perform searches against.
   **/
  addSearchProvider(searchProviderConfig: ContentSearchProviderConfig): void {
    this.configurationService.validateProviderConfig(searchProviderConfig);

    combineLatest([this.contentProviderFacade.contentProviders$, this.contentProviderFacade.selectedContentProviderId$])
      .pipe(
        take(1),
        map(([contentProviders, selectedContentProviderId]) => {
          const existingProvider = contentProviders.find(provider => provider.name === searchProviderConfig.providerName);
          if (existingProvider) {
            if (selectedContentProviderId === '') {
              this.contentProviderFacade.selectContentProvider(existingProvider.id);
            }
          } else {
            const providerId = this.contentProviderFacade.addContentProvider(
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

            // First content added is selected by default.
            if (!this.defaultSelected) {
              this.contentProviderFacade.selectContentProvider(providerId);
              this.defaultSelected = true;
            }
          }
        })
      )
      .subscribe();
  }
}
