import { EventEmitter } from "@angular/core";

export interface ISearchPanelComponent {
  searchText: string;
  searchTermChange: EventEmitter<string>;
  clearSearch: EventEmitter<void>;
  searchProviders: Array<{ id: string, name: string }> | null;
  contentSourceChanged: EventEmitter<string> | null;
  selectedSearchProviderId: string | null;
}
