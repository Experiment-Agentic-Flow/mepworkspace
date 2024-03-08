import { FilterCategory } from './filter-category';
import { EventEmitter } from '@angular/core';
import { FilterComponentConfig } from './filter-component-config';

export interface ISearchFilterPanelComponent {
  config?: FilterComponentConfig;
  categorySearchLevel?: 'all' | 'leaf';
  filters: FilterCategory[];
  itemExpanded: EventEmitter<string>;
  itemCollapsed: EventEmitter<string>;
  selectionChanged: EventEmitter<string[]>;
  selectedFilterIds: string[];
}
