import { ResultsComponentConfig } from './results-component-config';
import { EventEmitter } from '@angular/core';
import { ResultFilterCategory } from '@hcworkspace/shared/content/unified-search/data-access';
import { SingleMultipleOrNone } from 'devextreme/common';

export class PageChangeParams {
  pageNumber: number;
  pageSize: number;
}

export interface ISearchResultsPanelComponent {
  config: ResultsComponentConfig;
  pageChanged?: EventEmitter<PageChangeParams>;
  resultFiltersApplied: EventEmitter<Array<ResultFilterCategory>>;
  searchResultDetailsRequested: EventEmitter<string>;
  pageSize: number;
  paginationMode: 'client' | 'server';
  selectedItems: Array<{ id: string }>;
  selectedItemsChanged: EventEmitter<Array<{ id: string }>>;
  setSearchResults: (results: any[]) => void;
  setPagedSearchResults: (results, pageNumber, totalCount) => void;
  clearSearchResults: () => void;
  setSearchResultDetails: (resultsDetails: any) => void;
  componentBusyChange: EventEmitter<boolean>;
  rowDblClicked: EventEmitter<any>;
  enableColumnFilter: boolean;
  enableMultiSelect: boolean;
  showBeginYourSearchImage: boolean;
  showNothingToSearchForImage: boolean;
  showSelectedItemHasNoResultsImage: boolean;
  showDataLoadError?: boolean;
  filterCategories: Array<any>;
  selectedFilterCategories: Array<ResultFilterCategory>;
  resultFilterCategoriesLoading: boolean;
  sortingMode: SingleMultipleOrNone;
}

