import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { ResultFilterCategory } from '../../interfaces/result-filter-category';
import { IResultFilterPanelComponent } from '../../interfaces/result-filter-panel-component';

@Component({
  selector: 'mep-result-filter-panel',
  templateUrl: './result-filter-panel.component.html',
  styleUrls: ['./result-filter-panel.component.scss'],
})
export class ResultFilterPanelComponent implements IResultFilterPanelComponent {
  @Input() filterCategories: Array<ResultFilterCategory> = [];
  @Input() isLoading = false;

  @Output() resultFiltersApplied = new EventEmitter<Array<ResultFilterCategory>>();
  @Output() close = new EventEmitter<void>();

  isFilterItemsSelected = false;

  applyResultFiltersClicked() {
    const filterCategories: Array<ResultFilterCategory> = [];
    this.filterCategories.forEach((filterCategory) => {
      const filterItems = filterCategory.filterItems
        .filter((filterItem) => filterItem.isSelected);
      if (filterItems.length > 0) {
        filterCategories.push({
          filterKey: filterCategory.filterKey,
          filterTitle: filterCategory.filterTitle,
          filterItems,
        });
      }
    });
    this.   resultFiltersApplied.emit(filterCategories);
  }

  onFilterItemSelectionChanged() {
    this.isFilterItemsSelected = this.filterCategories.some((filterCategory) =>
      filterCategory.filterItems.some((filterItem) => filterItem.isSelected)
    );
  }

  onPanelClose() {
    this.close.emit();
  }
}
