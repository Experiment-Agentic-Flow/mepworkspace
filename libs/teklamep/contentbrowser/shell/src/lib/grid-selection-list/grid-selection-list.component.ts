/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { SearchFilterCategory } from '@hcworkspace/teklamep/contentbrowser/util';
import { select, Store } from '@ngrx/store';
import { combineLatest } from 'rxjs';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import { AptrinsicService } from '@hcworkspace/teklamep/shared/gainsight';
import { AptrinsicConstants } from '../gainsight/aptrinsic-constants';
import { ImagesMapping } from './images-mapping';

@Component({
  selector: 'mep-grid-selection-list',
  templateUrl: './grid-selection-list.component.html',
  styleUrls: ['./grid-selection-list.component.scss'],
})
export class GridSelectionListComponent implements OnInit {
  filterCategories: SearchFilterCategory[] = [];
  selectedCategoriesIds: string[] = [];
  categoryImages: Map<string, string>;
  showLoadingScreen: boolean;

  constructor(
    private contentBrowserFacade: ContentBrowserFacade,
    private readonly errorStore: Store<fromSharedState.ErrorState>,
    private readonly aptrinsicService: AptrinsicService
  ) {
    combineLatest([
      contentBrowserFacade.filterCategories$,
      contentBrowserFacade.selectedFilterCategories$,
      this.contentBrowserFacade.loadingState$,
    ]).subscribe(([filterCategories, selectedFilterCategories, loadingState]) => {
      if (selectedFilterCategories.length === 0) {
        this.filterCategories = filterCategories;
        this.selectedCategoriesIds = [];
      } else {
        this.selectedCategoriesIds = selectedFilterCategories.map((category) => category.id);
        this.filterCategories = selectedFilterCategories[selectedFilterCategories.length - 1].children;
      }
      this.showLoadingScreen = loadingState;
      if (this.showLoadingScreen) {
        this.filterCategories = [];
      }
    });
  }

  ngOnInit(): void {
    this.categoryImages = ImagesMapping.CategoryImagesPath;
    this.setError();
  }

  public selectItem(filterId: string) {
    this.trackSelectedOption(filterId, this.filterCategories);
    this.selectedCategoriesIds.push(filterId);
    this.contentBrowserFacade.updateSelectedFilters(this.selectedCategoriesIds);
  }

  /**
   * Track selected item for gainsight
   * @param selectionId
   * @param filterOptions
   */
  private trackSelectedOption(selectionId: string, filterOptions: SearchFilterCategory[]) {
    const option = filterOptions.find((item) => item.id === selectionId)?.filterHeading;
    this.aptrinsicService.aptrinsicTrack(AptrinsicConstants.selectOptionInImageView(option), {});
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
