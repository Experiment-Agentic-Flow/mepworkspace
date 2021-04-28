/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { FilterCategory } from '../../../../../../shared/content-search/ui/src/lib/interfaces/filter-category';
import { combineLatest } from 'rxjs';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { ContentDataService } from '@hcworkspace/teklamep/contentbrowser/util';
import { Breadcrumb } from '@hcworkspace/shared/ui';
import { Router } from '@angular/router';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import { select, Store } from '@ngrx/store';

@Component({
  selector: 'mep-selector',
  templateUrl: './selector.component.html',
  styleUrls: ['./selector.component.scss'],
})
export class SelectorComponent implements OnInit {
  filterCategories: FilterCategory[] = [];
  selectedFilterIds: string[] = [];
  breadCrumbs: Breadcrumb[] = [{ name: 'test' }, { name: 'test' }];

  constructor(
    private contentDataService: ContentDataService,
    private contentBrowserFacade: ContentBrowserFacade,
    private readonly errorStore: Store<fromSharedState.ErrorState>,
    private router: Router
  ) {
    combineLatest([
      this.contentBrowserFacade.filterCategories$,
      this.contentBrowserFacade.selectedFilterCategories$,
    ]).subscribe(([filterCategories, selectedFilterCategories]) => {
      this.selectedFilterIds = selectedFilterCategories.map((filter) => filter?.id);
      this.filterCategories = filterCategories;
      this.breadCrumbs = selectedFilterCategories.map((filter) => ({ name: filter?.filterHeading }));
    });
    if(this.filterCategories.length === 0){
      this.contentDataService.getInitialData().then((data) => 
        this.contentBrowserFacade.updateFiltersCategories(data as any)
      );
    }
  }

  ngOnInit(): void {
    this.setError();
  }

  itemExpanded(event: any) {
    this.contentBrowserFacade.updateSelectedFilters([event]);
  }

  itemCollapsed(event: any) {
    const index = this.selectedFilterIds.indexOf(event);
    const selectedIds = this.selectedFilterIds.slice(0, index);
    this.contentBrowserFacade.updateSelectedFilters(selectedIds);
  }

  selectionChanged(event: any) {
    let isLastPage = false;
    this.contentBrowserFacade.selectedFilterCategories$.subscribe(
      (selectedFilters) => isLastPage = selectedFilters.length > 0 && !selectedFilters[selectedFilters.length - 1].children
      .find((child)=> child.id === event[event.length - 1]).hasChildren
    )
    if(!isLastPage){
      this.contentBrowserFacade.updateSelectedFilters(event);
    }else{
      this.router.navigate(['/details']);
    }
  }

  selectionIndexChanged(index: number) {
    const selectedIds = this.selectedFilterIds.slice(0, index);
    this.contentBrowserFacade.updateSelectedFilters(selectedIds);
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
    //in the future it will be added the loading screens and the logic will be added then
  }
}
