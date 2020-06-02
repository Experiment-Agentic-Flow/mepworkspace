import { Type } from '@angular/core';
import { ContentSearchProvider } from '../../../../data-access/src';
import { ContentSearchBarComponent } from '@hcworkspace/shared/content-search/ui';

export class ContentProviderConfig {
  constructor() {}
  providerName: string;
  searchProvider: ContentSearchProvider;
  searchByFilter: boolean;
  
  componentOverrides: {
    searchBarComponent?: Type<ContentSearchBarComponent>
  } = { 
  };
}
