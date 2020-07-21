import { Type } from '@angular/core';
import { ResultsComponentConfig, ISearchPanelComponent, ISearchResultsPanelComponent } from '@hcworkspace/shared/content-search/ui';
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
    }

    resultsComponent: {
      componentOverride?: Type<ISearchResultsPanelComponent>;
      componentConfig: ResultsComponentConfig;
    }
  } = {
      searchComponent: {},
      resultsComponent: {
        componentConfig: undefined
      }
    }
}
