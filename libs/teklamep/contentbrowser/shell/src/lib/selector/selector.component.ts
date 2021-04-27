/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { FilterCategory } from '../../../../../../shared/content-search/ui/src/lib/interfaces/filter-category';
import { combineLatest } from 'rxjs';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { ContentDataService } from '@hcworkspace/teklamep/contentbrowser/util';
import { Breadcrumb } from '@hcworkspace/shared/ui';

@Component({
  selector: 'mep-selector',
  templateUrl: './selector.component.html',
  styleUrls: ['./selector.component.scss'],
})
export class SelectorComponent implements OnInit {
  filterCategories: FilterCategory[] = [];
  selectedFilterIds: string[] = [];
  breadCrumbs: Breadcrumb[] = [{ name: 'test' }, { name: 'test' }];

  constructor(private contentDataService: ContentDataService, private contentBrowserFacade: ContentBrowserFacade) {
    combineLatest([
      this.contentBrowserFacade.filterCategories$,
      this.contentBrowserFacade.selectedFilterCategories$,
    ]).subscribe(([filterCategories, selectedFilterCategories]) => {
      this.selectedFilterIds = selectedFilterCategories.map((filter) => filter?.id);
      this.filterCategories = filterCategories;
      this.breadCrumbs = selectedFilterCategories.map((filter) => ({ name: filter?.filterHeading }));
    });
    this.contentDataService.getInitialData().then((data) => 
      this.contentBrowserFacade.updateFiltersCategories(data as any)
    );
  }

  ngOnInit(): void {}

  itemExpanded(event: any) {
    this.contentBrowserFacade.updateSelectedFilters([event]);
  }
  itemCollapsed(event: any) {
    const index = this.selectedFilterIds.indexOf(event);
    const selectedIds = this.selectedFilterIds.slice(0, index);
    this.contentBrowserFacade.updateSelectedFilters(selectedIds);
  }
  selectionChanged(event: any) {
    this.contentBrowserFacade.updateSelectedFilters(event);
    //this.contentBrowserFacade.updateSelectedFiltersByLevel();
  }

  selectionIndexChanged(index: number) {
    const selectedIds = this.selectedFilterIds.slice(0, index);
    this.contentBrowserFacade.updateSelectedFilters(selectedIds);
  }
}
