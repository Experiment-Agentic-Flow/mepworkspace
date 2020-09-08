import { FilterCategory } from "./filter-category";
import { EventEmitter } from "@angular/core";

export interface ISearchFilterPanelComponent {
  filters: FilterCategory[];
  itemExpanded: EventEmitter<string>;
  itemCollapsed: EventEmitter<string>;
  itemSelected: EventEmitter<string>;
  selectionChanged: EventEmitter<string[]>;
  selectedFilterIds: string[];
}
