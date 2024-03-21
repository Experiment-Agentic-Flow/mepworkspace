import { Type } from '@angular/core';
import {
  ISearchPanelComponent,
  ISearchFilterPanelComponent,
  IBreadcrumbPanelComponent,
  ISearchResultsPanelComponent,
  SearchComponentConfig,
  IResultFilterPanelComponent,
  IAppliedResultFilterPanelComponent,
  AppliedResultFilterComponentConfig,
  FilterComponentConfig,
} from '@hcworkspace/shared/content/unified-search/ui';
import { ResultsComponentConfig } from '@hcworkspace/shared/content/unified-search/ui';
import { ContentSearchAdapter } from '@hcworkspace/shared/content/unified-search/data-access';

/**
 * Configuration required by a search provider to be searchable by content search
 */
export interface ContentSearchProviderConfig {
  /**
   * Display name of the provider
   **/
  providerName: string;
  /**
   * An identifier for the content being searched. This key will be specified as part of any event arg where applicable.
   **/
  providerKey: string;
  /**
   * Adapter to perform searches against the underlying provider
   */
  searchAdapter: ContentSearchAdapter;
  /**
   * Provider level configuration for content search components.
   *
   * Consumer level configuration should be specified via content search options.
   */
  components: {
    searchComponent?: {
      componentOverride?: Type<ISearchPanelComponent>;
      componentConfig: SearchComponentConfig;
    };

    filterComponent?: {
      componentOverride?: Type<ISearchFilterPanelComponent>;
      componentConfig: FilterComponentConfig;
    };

    breadcrumbComponent?: {
      componentOverride?: Type<IBreadcrumbPanelComponent>;
    };

    resultsComponent: {
      componentOverride?: Type<ISearchResultsPanelComponent>;
      componentConfig: ResultsComponentConfig;
    };

    resultFilterComponent?: {
      componentOverride?: Type<IResultFilterPanelComponent>;
    };

    appliedResultFilterComponent?: {
      componentOverride?: Type<IAppliedResultFilterPanelComponent>;
      componentConfig: AppliedResultFilterComponentConfig;
    };
  };
}
