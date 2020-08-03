import { EventEmitter } from "@angular/core";

export interface ISearchPanelComponent {
  searchText: string;
  searchTermChange: EventEmitter<string>;
  clearSearch: EventEmitter<void>;
}
