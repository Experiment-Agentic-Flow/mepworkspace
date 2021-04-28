/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as ContentBrowserActions from '../+state/content-browser.actions';
import { TreeViewState } from './content-browser.reducer';
import { contentBrowserSelectors } from '../+state/content-browser.selectors';
import { SearchFilterCategory } from '@hcworkspace/teklamep/contentbrowser/util';

@Injectable({ providedIn: 'root' })
export class ContentBrowserFacade {
  filterCategories$ = this.treeViewStore.select(contentBrowserSelectors.getFilterCategories);
  selectedFilterCategories$ = this.treeViewStore.select(contentBrowserSelectors.getSelectedFilterCategories);

  constructor(private treeViewStore: Store<TreeViewState>) {}

  updateSelectedFilters(selection: string[]) {
    this.treeViewStore.dispatch(ContentBrowserActions.updateSelectedFilters({ selection }));
  }

  updateFiltersCategories(selection: SearchFilterCategory[]) {
    this.treeViewStore.dispatch(
      ContentBrowserActions.loadFilterCategoriesSuccess({
        selectionElementChildren: selection
      })
    );
  }

  loadManufacturersAndCategories(): void {
    this.treeViewStore.dispatch(ContentBrowserActions.loadManufacturersAndCategories());
  }
}
