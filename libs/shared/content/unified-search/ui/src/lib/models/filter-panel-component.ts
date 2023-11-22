import { FilterCategory } from './filter-category';
import { EventEmitter } from '@angular/core';

export interface ISearchFilterPanelComponent {
  categorySearchLevel?: 'all' | 'leaf';
  filters: FilterCategory[];
  itemExpanded: EventEmitter<string>;
  itemCollapsed: EventEmitter<string>;
  selectionChanged: EventEmitter<string[]>;
  selectedFilterIds: string[];
}
