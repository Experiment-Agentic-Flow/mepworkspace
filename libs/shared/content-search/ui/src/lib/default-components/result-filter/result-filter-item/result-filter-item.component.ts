import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { ResultFilterCategory } from '../../../interfaces/result-filter-category';
import { ResultFilterCategoryItem } from '../../../interfaces/result-filter-category-item';

@Component({
  selector: 'mep-result-filter-item',
  templateUrl: './result-filter-item.component.html',
  styleUrls: ['./result-filter-item.component.scss'],
})
export class ResultFilterItemComponent implements OnChanges {
  private MAX_ITEMS = 10;
  filterCategoryItems: Array<ResultFilterCategoryItem> = [];
  @Input() filterCategory: ResultFilterCategory;
  @Output() filterItemSelectionChanged = new EventEmitter<void>()

  ngOnChanges(changes: SimpleChanges) {
    const filterCategory = (changes.filterCategory.currentValue as ResultFilterCategory);

    this.filterCategoryItems = filterCategory.filterItems.slice(0, this.MAX_ITEMS);
  }

  onFilterItemSelectionChanged() {
    this.filterItemSelectionChanged.emit();
  }
}
