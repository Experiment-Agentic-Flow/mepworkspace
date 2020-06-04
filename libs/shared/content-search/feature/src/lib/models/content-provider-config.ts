import { Type } from '@angular/core';
import { ContentSearchBarComponent, ResultsComponentParams, ContentSearchResultsComponent } from '@hcworkspace/shared/content-search/ui';
import { ContentSearchProvider } from '@hcworkspace/shared/content-search/data-access';

export abstract class ContentProviderConfig {
  providerName: string;
  searchProvider: ContentSearchProvider;

  components: {
    searchComponent: {
      componentOverride?: Type<ContentSearchBarComponent>
      params?: any;
    }
    resultsComponent: {
      componentOverride?: Type<ContentSearchResultsComponent>
      params: ResultsComponentParams;
    }
  }
}
