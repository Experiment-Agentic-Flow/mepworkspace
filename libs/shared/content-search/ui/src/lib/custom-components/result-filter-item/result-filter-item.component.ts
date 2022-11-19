import { Component, Input, OnChanges, SimpleChange, SimpleChanges } from '@angular/core';
import { ResultFilterCategory } from '../../interfaces/result-filter-category';

@Component({
  selector: 'mep-result-filter-item',
  templateUrl: './result-filter-item.component.html',
  styleUrls: ['./result-filter-item.component.scss'],
})
export class ResultFilterItemComponent implements OnChanges {
  private MAX_ITEMS = 5;
  filterCategoryItems: Array<string> = [];
  @Input() filterCategory: ResultFilterCategory;

  ngOnChanges(changes: SimpleChanges) {
    const filterCategory = (changes.filterCategory.currentValue as ResultFilterCategory);

    this.filterCategoryItems = filterCategory.filterItems.slice(0, this.MAX_ITEMS);
  }
}
