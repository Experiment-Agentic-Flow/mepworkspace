import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { ResultFilterCategory, ResultFilterFacade } from '@hcworkspace/shared/content/unified-search/data-access';
import { DxListComponent } from 'devextreme-angular';
import { Position } from 'devextreme/common';
import { combineLatest, filter, map, Observable, take } from 'rxjs';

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
  @Output() visibleChange = new EventEmitter<boolean>();

  filterItems = [];
  selectedFilterItems = [];
  filterCategories = [];
  isFilterItemsSelected = false;
  filterTitle: string = '';
  _filterKey: string = '';
  isLoading$: Observable<boolean>;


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
            this.filterTitle = category.filterTitle;
            this._filterKey = category.filterKey;
          }
        });
        return items.map((item => ({description: item})));
      })).subscribe((items) => {
        this.filterItems = items;
      });    
  }

  constructor(private resultFilterFacade: ResultFilterFacade) {
    this.isLoading$ = this.resultFilterFacade.isResultFiltersLoading$;
  }

  applyResultFiltersClicked() {
    this.resultFilterFacade.selectedFilterCategories$.pipe(take(1))
    .subscribe((selectedFilterCategories) => {
      const otherSelectedFilterCategories = selectedFilterCategories.filter((selectedFilterCategory) => selectedFilterCategory.filterKey !== this._filterKey);

      const filterCategories = [...otherSelectedFilterCategories, {
        filterKey: this._filterKey,
        filterTitle: this.filterTitle,
        filterItems: this.selectedFilterItems.map((item) => item.description),
      }];

      this.resultFilterFacade.resultFiltersApplied(filterCategories);
      this.visible = false;
      this.visibleChange.emit(false);
    });
  }

  onFilterItemSelectionChanged(e){
    if (e.addedItems.length > 0) {
      this.selectedFilterItems = [...this.selectedFilterItems, ...e.addedItems];
    }
    if (e.removedItems.length > 0) {
      this.selectedFilterItems = this.selectedFilterItems.filter((item) => !e.removedItems.includes(item));
    }
    
  }
 
  onPanelClose() {
    this.visible = false;
    this.visibleChange.emit(false);
  }
 
}