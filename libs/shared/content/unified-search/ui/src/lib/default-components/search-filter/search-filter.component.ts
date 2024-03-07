import { Component, Input, EventEmitter, Output } from '@angular/core';
import { ISearchFilterPanelComponent } from '../../models/filter-panel-component';
import { FilterCategory } from '../../models/filter-category';
import { FilterComponentConfig } from '../../models/filter-component-config';

@Component({
  selector: 'mep-content-search-filter',
  templateUrl: './search-filter.component.html',
  styleUrls: ['./search-filter.component.scss'],
})
export class SearchFilterComponent implements ISearchFilterPanelComponent {
  private filterCategories: FilterCategory[] = [];

  @Input() config: FilterComponentConfig;
  @Input() set filters(value: FilterCategory[]) {
    this.filterCategories = value;
  }
  get filters() {
    if (this.selectedFilterIds.length === 0) {
      return this.filterCategories;
    } else {
      return [this.findFilter(this.selectedFilterIds[this.selectedFilterIds.length - 1], this.filterCategories)];
    }
  }
  @Input() selectedFilterIds: string[] = [];
  @Output() selectionChanged = new EventEmitter<string[]>();
  @Output() itemExpanded = new EventEmitter<string>();
  @Output() itemCollapsed = new EventEmitter<string>();
  @Output() itemSelected = new EventEmitter<string>();

  constructor() {}

  categoryExpanded(category: FilterCategory) {
    this.itemExpanded.emit(category.id);
  }

  categoryCollapsed(category: FilterCategory) {
    this.itemCollapsed.emit(category.id);
  }

  categorySelected(category: FilterCategory) {
    if (this.selectedFilterIds.length > 0) {
      const lastCatId = this.selectedFilterIds[this.selectedFilterIds.length - 1];
      const lastCat = this.findFilter(lastCatId, this.filterCategories);
      if (lastCat.hasChildren && lastCat.children.find((item) => item.id === lastCatId)) {
        this.selectedFilterIds.splice(-1, 1);
      }
    }

    this.selectedFilterIds.push(category.id);

    // Auto-select single child(ren) from cached list
    while (category.hasChildren && category.children?.length === 1) {
      category = category.children[0];
      this.selectedFilterIds.push(category.id);
    }

    this.selectionChanged.emit(this.selectedFilterIds);
  }

  private findFilter(filterId: string, filters: FilterCategory[]) {
    const rootFilter = filters.find((f) => f.id === filterId);

    if (rootFilter) {
      return rootFilter;
    }

    const stack: Array<FilterCategory> = [...filters];
    let parentFilter;
    while (stack.length > 0) {
      const filter = stack.pop();
      if (filter.id === filterId) {
        return filter.hasChildren ? filter : parentFilter; // Return the parent when the identified filter is leaf node.
      }
      if (filter.children) {
        parentFilter = filter;
        stack.push(...filter.children);
      }
    }
  }
}
