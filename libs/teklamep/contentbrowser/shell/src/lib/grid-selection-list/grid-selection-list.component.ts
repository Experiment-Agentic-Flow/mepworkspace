/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SearchFilterCategory } from '@hcworkspace/teklamep/contentbrowser/util';
import { select, Store } from '@ngrx/store';
import { combineLatest } from 'rxjs';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';

@Component({
  selector: 'mep-grid-selection-list',
  templateUrl: './grid-selection-list.component.html',
  styleUrls: ['./grid-selection-list.component.scss'],
})
export class GridSelectionListComponent implements OnInit {
  filterCategories: SearchFilterCategory[] = [];
  selectedCategoriesIds: string[] = [];

  constructor(
    private contentBrowserFacade: ContentBrowserFacade,
    private router: Router,
    private readonly errorStore: Store<fromSharedState.ErrorState>
  ) {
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

  ngOnInit(): void {
    this.setError();
  }

  public selectItem(filterId: string) {
    if (!this.filterCategories.find((filter) => filter.id === filterId).hasChildren) {
      this.router.navigate(['/details']);
    }
    this.selectedCategoriesIds.push(filterId);
    this.contentBrowserFacade.updateSelectedFilters(this.selectedCategoriesIds);
  }

  /**
   * Sets error
   */
  private setError() {
    this.errorStore.pipe(select(fromSharedState.getError)).subscribe((error) => {
      if (error) {
        this.disableUiInteractions();
      }
    });
  }

  disableUiInteractions() {
    this.filterCategories = [];
  }
}
