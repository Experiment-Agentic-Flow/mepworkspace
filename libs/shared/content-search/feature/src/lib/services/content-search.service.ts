import { Injectable } from '@angular/core';
import { SearchProviderFacade } from '@hcworkspace/shared/content-search/data-access';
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
import { Observable } from 'rxjs';
import { ContentSearchEventKeys } from '../models/content-search-event-keys';
import { ContentSearchConfigurationService } from './content-search-configuration.service';
import { first, map, take } from 'rxjs/operators';
import { ItemAddedEvent } from '../models/events/item-added-event';

/**
 * Service that provides all interactions with Content Search
 * */
@Injectable({ providedIn: 'root' })
export class ContentSearchService {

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
    private searchProviderFacade: SearchProviderFacade,
    private componentRegistrationService: ComponentRegistrationService,
    private configurationService: ContentSearchConfigurationService
  ) { }

  async addSearchProviders(searchProviderConfigs: ContentSearchProviderConfig[]) {
    this.searchProviderFacade.removeSearchProviders();
    searchProviderConfigs.forEach(provider => {
      let providerId: string = this.addSearchProvider(provider);
      if (provider.providerKey == this.options.selectedProviderKey) {
        this.searchProviderFacade.selectSearchProvider(providerId);
      }
    });

    let isProviderSelected: boolean;
    this.searchProviderFacade.selectedSearchProvider$.pipe(
      take(1),
      map(p => {
        isProviderSelected = (p !== undefined);
      })).subscribe();

    if (!isProviderSelected) {
      this.searchProviderFacade.searchProviders$.pipe(
        first(),
        map(sp => sp[0]?.id)
      ).subscribe(providerId => this.searchProviderFacade.selectSearchProvider(providerId));
    }
  }

  /**
   * Register search providers that should be available to content search to perform searches against.
   **/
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
