import { EventEmitter } from '@angular/core';
import { ResultFilterCategory } from './result-filter-category';

export interface IResultFilterPanelComponent {
  close: EventEmitter<any>;
  filterCategories: Array<ResultFilterCategory>;
  isLoading: boolean;
}
