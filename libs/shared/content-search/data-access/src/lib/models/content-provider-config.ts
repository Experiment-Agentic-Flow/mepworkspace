import { Type } from '@angular/core';
import { ContentSearchProvider } from '../..';

export class ContentProviderConfig {
  constructor() {}
  providerName: string;
  searchProvider: ContentSearchProvider;
  searchByFilter: boolean;
  
  componentOverrides: {
  } = {};
}
