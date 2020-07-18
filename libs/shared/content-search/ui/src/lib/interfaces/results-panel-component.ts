import { ResultsComponentConfig } from "./results-component-config";
import { EventEmitter } from "@angular/core";

export class PageChangeParams {
  pageNumber: number;
  pageSize: number;
}

export interface ISearchResultsPanelComponent {
  config: ResultsComponentConfig;
  searchResults: any[];
  pageChanged?: EventEmitter<PageChangeParams>;
  pageSize: number;
  selectionChanged: EventEmitter<string[]>;
}
