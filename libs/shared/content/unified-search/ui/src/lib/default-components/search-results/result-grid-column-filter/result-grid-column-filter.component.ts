import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ResultFilterCategory } from '@hcworkspace/shared/content/unified-search/data-access';
import { Position } from 'devextreme/common';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-results-grid-column-filter', 
  templateUrl: './result-grid-column-filter.component.html',
  styleUrl: './result-grid-column-filter.component.scss',
  standalone: false
})
export class ResultsGridColumnFilterComponent {  
  @Input() visible: boolean = false;
  @Input() position: Position;
  @Input() filterCategories: Array<ResultFilterCategory> = [];
  @Input() selectedFilterCategories: Array<ResultFilterCategory> = [];
  @Input() resultFilterCategoriesLoading: boolean = true;

  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() resultFiltersApplied = new EventEmitter<Array<ResultFilterCategory>>();


  filterItems = [];
  selectedFilterItems = [];
  isFilterItemsSelected = false;
  filterTitle: string = '';
  _filterKey: string = '';
  isLoading$: Observable<boolean>;


  @Input() 
  public set filterKey(value){
    if (!this.resultFilterCategoriesLoading){
      let items: string[] = []

      this.filterCategories?.forEach((category) => {
        if (category.filterKey === value) {
          items = category.filterItems;
          this.filterTitle = category.filterTitle;
          this._filterKey = category.filterKey;
        }
      });
      this.filterItems = items.map((item => ({description: item})));
    }
  }

  constructor() { }

  applyResultFiltersClicked() {
   
    const otherSelectedFilterCategories = this.selectedFilterCategories.filter((selectedFilterCategory) => selectedFilterCategory.filterKey !== this._filterKey);

    const filterCategories = [...otherSelectedFilterCategories, {
      filterKey: this._filterKey,
      filterTitle: this.filterTitle,
      filterItems: this.selectedFilterItems.map((item) => item.description),
    }];

    this.resultFiltersApplied.emit(filterCategories);
    this.visible = false;
    this.visibleChange.emit(false);
  }

  onFilterItemSelectionChanged(e){
    if (e.addedItems.length > 0) {
      this.selectedFilterItems = [...this.selectedFilterItems, ...e.addedItems];
    }
    if (e.removedItems.length > 0) {
      this.selectedFilterItems = this.selectedFilterItems.filter((item) => !e.removedItems.includes(item));
    }
    
  }

  onCancel() {
    this.visible = false;
    this.visibleChange.emit(false);
  }

  onPanelClosing(e) {
    this.visibleChange.emit(false);
  }

 
}