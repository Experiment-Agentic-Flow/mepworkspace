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
import { AptrinsicService } from '@hcworkspace/teklamep/shared/gainsight';
import { AptrinsicConstants } from '../gainsight/aptrinsic-constants';
import { StateUtil } from '../+state/state.util';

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
    private readonly errorStore: Store<fromSharedState.ErrorState>,
    private readonly aptrinsicService: AptrinsicService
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
      this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.openedViaEditButton, {});
      return;
    }
    if (UserConfig.PreselectedProductType) {
      this.contentBrowserFacade.LoadPreselectedProductType(UserConfig.PreselectedProductType);
      this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.openedViaSpecificCategoryButton, {});
      UserConfig.resetPreselectedProductType();
      return;
    }
    if (UserConfig.PreselectedComponentGroup) {
      this.contentBrowserFacade.LoadPreselectedComponentGroup(UserConfig.PreselectedComponentGroup);
      this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.openedViaComponentGroupButton, {});
      UserConfig.resetPreselectedComponentGroup();
      return;
    }

    if (!this.hasPreviousSelection && this.filterCategories.length === 0) {
      this.contentBrowserFacade.loadManufacturersAndDisciplines();
    }
    this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.openedViaCatalogButton, {});
  }

  itemExpanded(event: any) {
    this.trackSelectedOption([event]);
    this.contentBrowserFacade.updateSelectedFilters([event]);
  }

  itemCollapsed(event: any) {
    const index = this.selectedFilterIds.indexOf(event);
    const selectedIds = this.selectedFilterIds.slice(0, index);
    this.contentBrowserFacade.updateSelectedFilters(selectedIds);
  }

  selectionChanged(event: any) {
    this.contentBrowserFacade.updateSelectedFilters(event);
    this.trackSelectedOption(event);
  }

  /**
   * Track selected item for gainsight
   * @param ids
   */
  private trackSelectedOption(ids: string[]) {
    const headings = StateUtil.findHeadingById(ids, this.filterCategories);
    this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.selectOptionInTreeView(headings[headings.length - 1]), {});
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
