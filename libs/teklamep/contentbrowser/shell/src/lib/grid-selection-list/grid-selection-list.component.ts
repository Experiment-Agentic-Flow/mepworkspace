/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SearchFilterCategory } from '@hcworkspace/teklamep/contentbrowser/util';
import { combineLatest } from 'rxjs';
import { ContentBrowserFacade } from '../+state/content-browser.facade';

@Component({
  selector: 'mep-grid-selection-list',
  templateUrl: './grid-selection-list.component.html',
  styleUrls: ['./grid-selection-list.component.scss'],
})
export class GridSelectionListComponent implements OnInit {
  filterCategories: SearchFilterCategory[] = [];
  selectedCategoriesIds: string[] = [];

  constructor(private contentBrowserFacade: ContentBrowserFacade, private router: Router) {
    combineLatest([contentBrowserFacade.filterCategories$, contentBrowserFacade.selectedFilterCategories$]).subscribe(
      ([filterCategories, selectedFilterCategories]) => {
        if (selectedFilterCategories.length === 0) {
          this.filterCategories = filterCategories;
          this.selectedCategoriesIds = [];
        } else {
          this.selectedCategoriesIds = selectedFilterCategories.map((category) => category.id);
          this.filterCategories = selectedFilterCategories[selectedFilterCategories.length - 1].children;
        }
      }
    );
  }

  ngOnInit(): void {}

  public selectItem(filterId: string) {
    
    if (!this.filterCategories.find((filter) => filter.id === filterId).hasChildren) {
      this.router.navigate(['/details']);
    }
    this.selectedCategoriesIds.push(filterId);
    this.contentBrowserFacade.updateSelectedFilters(this.selectedCategoriesIds);
  }
}
