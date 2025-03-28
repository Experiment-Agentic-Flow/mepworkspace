import { Component, Input } from '@angular/core';
import { ResultFilterFacade } from '@hcworkspace/shared/content/unified-search/data-access';
import { Position } from 'devextreme/common';
import { combineLatest, filter, map, take } from 'rxjs';

@Component({
  selector: 'mep-results-grid-filter-panel', 
  templateUrl: './results-grid-filter-panel.component.html',
  styleUrl: './results-grid-filter-panel.component.scss',
  standalone: false
})
export class ResultsGridFilterPanelComponent {

  @Input() visible: boolean = false;
  @Input() position: Position;

  filterItems = [];


  @Input() 
  public set dataField(value){
    combineLatest([this.resultFilterFacade.filterCategories$, this.resultFilterFacade.isResultFiltersLoading$]).pipe(
      filter(([_,isResultFiltersLoading]) => isResultFiltersLoading === false),
      take(1),
      map(([filterCategories]) => {    
        let items: string[] = []     
        filterCategories.forEach((category) => {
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

 
 
}