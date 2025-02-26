import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { ResultFilterCategory } from '../../../models/result-filter-category';
import { ResultFilterCategoryItem } from '../../../models/result-filter-category-item';

@Component({
  selector: 'mep-result-filter-item',
  templateUrl: './result-filter-item.component.html',
  styleUrls: ['./result-filter-item.component.scss'],
  standalone: false
})
export class ResultFilterItemComponent implements OnChanges {
  private MAX_INITIAL_ITEMS = 4;
  filterCategoryItems: Array<ResultFilterCategoryItem> = [];
  isShowMoreFiltersVisible = true;
  isExpandFiltersVisible: boolean = true;
  @Input() filterCategory: ResultFilterCategory;
  @Output() filterItemSelectionChanged = new EventEmitter<void>();

  ngOnChanges(changes: SimpleChanges) {
    const filterCategory = changes.filterCategory.currentValue as ResultFilterCategory;

    this.filterCategoryItems = filterCategory.filterItems.slice(0, this.MAX_INITIAL_ITEMS);
    this.isExpandFiltersVisible = filterCategory.filterItems.length > this.MAX_INITIAL_ITEMS;
  }

  onFilterItemSelectionChanged() {
    this.filterItemSelectionChanged.emit();
  }

  showMoreFilters() {
    this.isShowMoreFiltersVisible = false;
    this.filterCategoryItems = this.filterCategory.filterItems;
  }

  showLessFilters() {
    this.isShowMoreFiltersVisible = true;
    this.filterCategoryItems = this.filterCategoryItems.slice(0, this.MAX_INITIAL_ITEMS);
  }
}
