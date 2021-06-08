import { EventEmitter } from "@angular/core";

export interface ISearchPanelComponent {
  searchProviders: Array<{ id: string, name: string }> | null;
  searchText: string;
  selectedSearchProviderId: string | null;

  clearSearch: EventEmitter<void>;
  searchProviderChanged: EventEmitter<string> | null;
  searchTermChange: EventEmitter<string>;
}
