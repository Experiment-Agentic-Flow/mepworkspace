import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { FilterCategory } from '../../models/filter-category';

@Component({
  selector: 'mep-category-selector',
  templateUrl: './category-selector.component.html',
  styleUrls: ['./category-selector.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CategorySelectorComponent {
  @Input() category: FilterCategory;
  @Input() expanded = false;

  @Output() categoryExpanded = new EventEmitter<FilterCategory>();
  @Output() categoryCollapsed = new EventEmitter<FilterCategory>();
  @Output() subCategorySelected = new EventEmitter<FilterCategory>();

  constructor() {}

  toggleExpanded = () => {
    this.expanded = !this.expanded;
    if (this.expanded) {
      this.categoryExpanded.emit(this.category);
    } else {
      this.categoryCollapsed.emit(this.category);
    }
  };

  subCategoryClicked(category: FilterCategory) {
    this.subCategorySelected.emit(category);
  }
}
