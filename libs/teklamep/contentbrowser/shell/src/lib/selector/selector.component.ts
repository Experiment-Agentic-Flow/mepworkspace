/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { combineLatest } from 'rxjs';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import { select, Store } from '@ngrx/store';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { SearchFilterCategory } from '@hcworkspace/teklamep/contentbrowser/util';

@Component({
  selector: 'mep-selector',
  templateUrl: './selector.component.html',
  styleUrls: ['./selector.component.scss'],
})
export class SelectorComponent implements OnInit {
  filterCategories: SearchFilterCategory[] = [];
  selectedFilterIds: string[] = [];
  hasPreviousSelection = false;
  showLoadingScreenOnTreeView = true;

  constructor(
    private contentBrowserFacade: ContentBrowserFacade,
    private readonly errorStore: Store<fromSharedState.ErrorState>
  ) {}

  ngOnInit(): void {
    combineLatest([
      this.contentBrowserFacade.filterCategories$,
      this.contentBrowserFacade.selectedFilterCategories$,
      this.contentBrowserFacade.loadingState$,
    ]).subscribe(([filterCategories, selectedFilterCategories, loadingState]) => {
      this.selectedFilterIds = selectedFilterCategories.map((filter) => filter.id);
      this.filterCategories = filterCategories;
      this.showLoadingScreenOnTreeView = loadingState;
      this.hasPreviousSelection = !this.hasPreviousSelection && selectedFilterCategories.length > 0;
    });
    this.setError();
    if (UserConfig.TrimbleIdForEdit) {
      this.contentBrowserFacade.InitializeEditMode(UserConfig.TrimbleIdForEdit);
      return;
    }
    if (UserConfig.PreselectedComponentGroup) {
      this.contentBrowserFacade.LoadPreselectedComponentGroup(UserConfig.PreselectedComponentGroup);
      return;
    }
    if (UserConfig.PreselectedProductType) {
      this.contentBrowserFacade.LoadPreselectedProductType(UserConfig.PreselectedProductType);
      return;
    }

    if (!this.hasPreviousSelection && this.filterCategories.length === 0) {
      this.contentBrowserFacade.loadManufacturersAndDisciplines();
    }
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
    this.contentBrowserFacade.updateSelectedFilters(event);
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
    this.showLoadingScreenOnTreeView = true;
    this.filterCategories = [];
  }
}
