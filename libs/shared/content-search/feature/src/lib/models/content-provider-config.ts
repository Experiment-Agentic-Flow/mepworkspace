import { Type } from '@angular/core';
import { ISearchPanelComponent, ISearchFilterPanelComponent, ISearchResultsPanelComponent } from '@hcworkspace/shared/content-search/ui';
import { FilterComponentConfig, ResultsComponentConfig } from '@hcworkspace/shared/content-search/ui';
import { ContentSearchProvider } from '@hcworkspace/shared/content-search/data-access';

/**
 * Configuration options that must be provided by a content provider.
 */
export abstract class ContentProviderConfig {
  providerName: string;
  searchProvider: ContentSearchProvider;

  components: {
    searchComponent: {
      componentOverride?: Type<ISearchPanelComponent>;
    },

    filterComponent: {
      componentOverride?: Type<ISearchFilterPanelComponent>;
    },

    resultsComponent: {
      componentOverride?: Type<ISearchResultsPanelComponent>;
      componentConfig: ResultsComponentConfig;
    }
  } = {
      searchComponent: {},
      filterComponent: {},
      resultsComponent: {
        componentConfig: undefined
      }
    }
}
