import { Component, Input, ViewChild } from '@angular/core';
import { ResultFilterCategory, ResultFilterFacade } from '@hcworkspace/shared/content/unified-search/data-access';
import { DxListComponent } from 'devextreme-angular';
import { Position } from 'devextreme/common';
import { combineLatest, filter, map, take } from 'rxjs';

@Component({
  selector: 'mep-results-grid-filter-panel', 
  templateUrl: './results-grid-filter-panel.component.html',
  styleUrl: './results-grid-filter-panel.component.scss',
  standalone: false
})
export class ResultsGridFilterPanelComponent {

  @ViewChild('filterItemsList') filterItemsList: DxListComponent;

  @Input() visible: boolean = false;
  @Input() position: Position;

  filterItems = [];
  selectedFilterItems = [];
  filterCategories = [];
  isFilterItemsSelected = false;
  selectedItems = [];


  @Input() 
  public set filterKey(value){
    combineLatest([this.resultFilterFacade.filterCategories$, this.resultFilterFacade.isResultFiltersLoading$]).pipe(
      filter(([_,isResultFiltersLoading]) => isResultFiltersLoading === false),
      take(1),
      map(([filterCategories]) => {    
        let items: string[] = []
        this.filterCategories = [...filterCategories];
        this.filterCategories.forEach((category) => {
          if (category.filterKey === value) {
            items = category.filterItems;
          }
        });
        return items.map((item => ({text: item})));
      })).subscribe((items) => {
        this.filterItems = items;
      });    
  }

  constructor(private resultFilterFacade: ResultFilterFacade) {
    
  }

  applyResultFiltersClicked() {
    const filterCategories: Array<ResultFilterCategory> = [];
    this.filterCategories.forEach((filterCategory) => {
      const filterItems = filterCategory.filterItems.filter((filterItem) => filterItem.isSelected);
      if (filterItems.length > 0) {
        filterCategories.push({
          filterKey: filterCategory.filterKey,
          filterTitle: filterCategory.filterTitle,
          filterItems,
        });
      }
    });

    this.resultFilterFacade.resultFiltersApplied(
      filterCategories.map((filterCategory) => ({
        filterKey: filterCategory.filterKey,
        filterTitle: filterCategory.filterTitle,
        filterItems: filterCategory.filterItems.map((filterItem) => filterItem.description),
      }))
    );
 
  }

  onFilterItemSelectionChanged(e){
    if (e.addedItems.length > 0) {
      this.selectedItems = [...this.selectedItems, ...e.addedItems];
    }
    if (e.removedItems.length > 0) {
      this.selectedItems = this.selectedItems.filter((item) => !e.removedItems.includes(item));
    }
    
  }
 
  onPanelClose() {
    this.visible = false;
  }
 
}