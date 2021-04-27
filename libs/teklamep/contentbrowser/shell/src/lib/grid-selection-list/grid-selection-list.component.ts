/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FilterCategory } from 'libs/shared/content-search/ui/src/lib/interfaces/filter-category';
import { combineLatest } from 'rxjs';
import { ContentBrowserFacade } from '../+state/content-browser.facade';

@Component({
  selector: 'mep-grid-selection-list',
  templateUrl: './grid-selection-list.component.html',
  styleUrls: ['./grid-selection-list.component.scss'],
})
export class GridSelectionListComponent implements OnInit {

  filterCategories: FilterCategory[] = [];
  selectedCategoriesIds: string[] = [];

  constructor(private contentBrowserFacade: ContentBrowserFacade, private router: Router) {
    combineLatest([
      contentBrowserFacade.filterCategories$,
      contentBrowserFacade.selectedFilterCategories$,
    ]).subscribe(([filterCategories, selectedFilterCategories]) => {
      if(selectedFilterCategories.length === 0){
        this.filterCategories = filterCategories;
        this.selectedCategoriesIds = [];
      }else{
        this.selectedCategoriesIds = selectedFilterCategories.map((category) => category.id);
        this.filterCategories = selectedFilterCategories[selectedFilterCategories.length - 1].children;
      }
    });
  }

  ngOnInit(): void {
  }

  public selectItem(item: FilterCategory) {
    if(item.hasChildren){
      this.selectedCategoriesIds.push(item.id);
      this.contentBrowserFacade.updateSelectedFilters(this.selectedCategoriesIds);
      //this.contentBrowserFacade.updateSelectedFiltersByLevel();
    }else{
      this.selectedCategoriesIds = [];
      this.contentBrowserFacade.updateSelectedFilters([]);
      //this.contentBrowserFacade.updateSelectedFiltersByLevel();
      this.router.navigate(['/details']);
    }
  }
}
