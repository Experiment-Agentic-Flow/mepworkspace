import { ResultsComponentConfig } from './results-component-config';
import { EventEmitter, Signal } from '@angular/core';

export class PageChangeParams {
  pageNumber: number;
  pageSize: number;
}

export interface ISearchResultsPanelComponent {
  config: ResultsComponentConfig;
  pageChanged?: EventEmitter<PageChangeParams>;
  pageSize: number;
  paginationMode: 'client' | 'server';
  selectedItems: Array<{ id: string }>;
  selectedItemsChanged: EventEmitter<Array<{ id: string }>>;
  setSearchResults: (results: any[]) => void;
  setPagedSearchResults: (results, pageNumber, totalCount) => void;
  clearSearchResults: () => void;
  componentBusyChange: EventEmitter<boolean>;
  rowDblClicked: EventEmitter<any>;
  enableColumnFilter: boolean;
  enableMultiSelect: boolean;
  showBeginYourSearchImage: boolean;
  showNothingToSearchForImage: boolean;
  showSelectedItemHasNoResultsImage: boolean;
  showDataLoadError?: boolean;
  enableCustomFiltering: boolean;
  
}
