import { ResultsComponentConfig } from './results-component-config';
import { EventEmitter } from '@angular/core';

export class PageChangeParams {
  pageNumber: number;
  pageSize: number;
}

export interface ISearchResultsPanelComponent {
  config: ResultsComponentConfig;
  pageChanged?: EventEmitter<PageChangeParams>;
  pageSize: number;
  paginationMode: 'client' | 'server';
  selectedItems: string[];
  selectedItemsChanged: EventEmitter<string[]>;
  setSearchResults: (results: any[]) => void;
  setPagedSearchResults: (results, pageNumber, totalCount) => void;
  componentBusy: EventEmitter<boolean>;
  rowDblClicked: EventEmitter<any>;
  enableColumnFilter: boolean;
  showBeginYourSearchImage: boolean;
}
