import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { ResultFilterCategory } from '@hcworkspace/shared/content/unified-search/data-access';
import { Position } from 'devextreme/common';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-results-grid-column-filter', 
  templateUrl: './result-grid-column-filter.component.html',
  styleUrl: './result-grid-column-filter.component.scss',
  standalone: false
})
export class ResultsGridColumnFilterComponent implements OnChanges {  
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
  isLoading$: Observable<boolean>;


  @Input() filterKey: string = '';

  constructor() { }
  
  ngOnChanges(changes: SimpleChanges): void {
    const test = {...changes};
    test.visible =null;
    changes.visible === null;

    //Only set the filter categpries if the categories have loaded and the filter key is set and the panel is visible
    if (!this.resultFilterCategoriesLoading && this.filterKey && (changes.visible?.currentValue === true || (!changes.visible && this.visible === true))) {
      let items: string[] = []

      this.filterCategories?.forEach((category) => {
        if (category.filterKey === this.filterKey) {
          items = category.filterItems;
          this.filterTitle = category.filterTitle;
        }
      });
      this.filterItems = items.map((item => ({description: item})));
    }
  }

  applyResultFiltersClicked() {
   
    const otherSelectedFilterCategories = this.selectedFilterCategories.filter((selectedFilterCategory) => selectedFilterCategory.filterKey !== this.filterKey);

    const filterCategories = [...otherSelectedFilterCategories, {
      filterKey: this.filterKey,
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