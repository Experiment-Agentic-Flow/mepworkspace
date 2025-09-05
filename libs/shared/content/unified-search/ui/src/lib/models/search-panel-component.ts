import { EventEmitter } from '@angular/core';

export interface ISearchPanelComponent {
  searchProviders: Array<{ id: string; name: string; key?: string; }> | null;
  searchText: string;
  selectedSearchProviderId: string | null;
  hideProviderDropdown: boolean;

  clearSearch: EventEmitter<void>;
  searchProviderChanged: EventEmitter<string> | null;
  searchTermChange: EventEmitter<string>;
}
