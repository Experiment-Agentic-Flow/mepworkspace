import { Type } from '@angular/core';
import { ISearchPanelComponent, ISearchFilterPanelComponent, IBreadcrumbPanelComponent, ISearchResultsPanelComponent } from '@hcworkspace/shared/content-search/ui';
import { ResultsComponentConfig } from '@hcworkspace/shared/content-search/ui';
import { ContentSearchAdapter } from '@hcworkspace/shared/content-search/data-access';

/**
 * Configuration options that must be provided by a content provider.
 */
export abstract class ContentProviderConfig {
  /**
   * Friendly name that will be used when the provider needs to be displayed within content search
   **/
  abstract providerName: string;
  /**
   * An identifier for the content being searched. This key will be passed as an event arg where applicable.
   **/
  abstract providerKey: string;
  abstract searchAdapter: ContentSearchAdapter;
  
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
