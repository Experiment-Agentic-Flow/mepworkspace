import { Injectable } from '@angular/core';
import { ContentProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { ComponentRegistrationService } from './component-registration.service';
import { SearchBarComponent, ResultsGridComponent } from '@hcworkspace/shared/content-search/ui';
import { ContentPanelComponentKey } from '../components/content-panels/content-panel-component-keys';
import { ContentProviderConfig } from '../models/content-provider-config';

@Injectable({ providedIn: 'root' })
export class ContentSearchService {
  defaultSelected = false;

  constructor(
    private contentProviderFacade: ContentProviderFacade,
    private componentRegistrationService: ComponentRegistrationService) {
  }

  addContentProvider(providerConfig: ContentProviderConfig): void {
    if (!providerConfig) { throw 'Invalid provider configuration'; }
    if (!providerConfig.searchProvider) { throw 'Invalid provider configuration. A search provider must be specified'; }

    const providerId = this.contentProviderFacade.addContentProvider(providerConfig.providerName, providerConfig.searchProvider);

    this.componentRegistrationService.registerComponent(
      providerId,
      ContentPanelComponentKey.searchBar,
      providerConfig.components.searchComponent.componentOverride || SearchBarComponent,
      providerConfig.components.searchComponent.params
    );

    this.componentRegistrationService.registerComponent(
      providerId,
      ContentPanelComponentKey.searchResults,
      providerConfig.components.resultsComponent.componentOverride || ResultsGridComponent,
      providerConfig.components.resultsComponent.params
    );

    // First content added is selected by default.
    if (!this.defaultSelected) {
      this.contentProviderFacade.selectContentProvider(providerId);
      this.defaultSelected = true;
    }
  }
}
