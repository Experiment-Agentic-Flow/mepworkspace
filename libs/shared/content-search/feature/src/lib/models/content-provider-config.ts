import { Type } from '@angular/core';
import { ResultsComponentParams } from '@hcworkspace/shared/content-search/ui';
import { ContentSearchProvider } from '@hcworkspace/shared/content-search/data-access';
import { ISearchPanelComponent } from 'libs/shared/content-search/ui/src/lib/interfaces/search-panel-component';
import { ISearchResultsPanelComponent } from 'libs/shared/content-search/ui/src/lib/interfaces/results-panel-component';

export abstract class ContentProviderConfig {
  providerName: string;
  searchProvider: ContentSearchProvider;

  components: {
    searchComponent: {
      componentOverride?: Type<ISearchPanelComponent>
      params?: any;
    }

    resultsComponent: {
      componentOverride?: Type<ISearchResultsPanelComponent>
      params: ResultsComponentParams;
    }
  }
}
