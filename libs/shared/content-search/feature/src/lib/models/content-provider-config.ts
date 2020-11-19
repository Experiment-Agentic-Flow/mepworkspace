import { Type } from '@angular/core';
import { ISearchPanelComponent, ISearchFilterPanelComponent, IBreadcrumbPanelComponent, ISearchResultsPanelComponent } from '@hcworkspace/shared/content-search/ui';
import { ResultsComponentConfig } from '@hcworkspace/shared/content-search/ui';
import { ContentSearchProvider } from '@hcworkspace/shared/content-search/data-access';

/**
 * Configuration options that must be provided by a content provider.
 */
export abstract class ContentProviderConfig {
  providerName: string;
  searchProvider: ContentSearchProvider;
  providerNameTranslationKey: string;

  components: {
    searchComponent: {
      componentOverride?: Type<ISearchPanelComponent>;
    },

    filterComponent: {
      componentOverride?: Type<ISearchFilterPanelComponent>;
    },

    breadcrumbComponent: {
      componentOverride?: Type<IBreadcrumbPanelComponent>;
    }

    resultsComponent: {
      componentOverride?: Type<ISearchResultsPanelComponent>;
      componentConfig: ResultsComponentConfig;
    }
  } = {
      searchComponent: {},
      filterComponent: {},
      breadcrumbComponent: {},
      resultsComponent: {
        componentConfig: undefined
      }
    }
}
