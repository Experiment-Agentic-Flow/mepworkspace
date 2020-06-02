import { Type } from '@angular/core';
import { ContentSearchBarComponent } from './content-search-component';

export class ContentProviderOptions {
  constructor() { }

  componentOverrides: {
    searchBarComponent?: Type<ContentSearchBarComponent>
  } = {};
}
