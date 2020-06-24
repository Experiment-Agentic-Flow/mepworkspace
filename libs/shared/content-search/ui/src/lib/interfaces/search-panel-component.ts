import { EventEmitter } from "@angular/core";

export interface ISearchPanelComponent {
  searchTermChange: EventEmitter<string>;
}
