import { EventEmitter } from '@angular/core';
import { ResultFilterCategory } from './result-filter-category';

export interface IResultFilterPanelComponent {
  applyResultFilters: EventEmitter<Array<ResultFilterCategory>>;
  close: EventEmitter<void>;
  filterCategories: Array<ResultFilterCategory>;
  isLoading: boolean;
}
