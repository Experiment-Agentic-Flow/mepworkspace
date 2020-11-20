import { EventEmitter } from "@angular/core";

export interface ISearchPanelComponent {
  searchText: string;
  searchTermChange: EventEmitter<string>;
  clearSearch: EventEmitter<void>;
  contentProviders: Array<{id:string, name: string}> | null;
  contentSourceChanged: EventEmitter<string> | null;
  selectedContentProviderId: string | null;
}
