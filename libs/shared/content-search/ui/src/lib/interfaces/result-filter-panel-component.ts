import { EventEmitter } from '@angular/core';
import { ResultFilterCategory } from './result-filter-category';

export interface IResultFilterPanelComponent {
  close: EventEmitter<void>;
  filterCategories: Array<ResultFilterCategory>;
  isLoading: boolean;
  resultFiltersApplied: EventEmitter<Array<ResultFilterCategory>>;
}
