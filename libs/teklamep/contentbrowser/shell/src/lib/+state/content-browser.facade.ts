/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as ContentBrowserActions from '../+state/content-browser.actions';
import { TreeViewState } from './content-browser.reducer';
import { contentBrowserSelectors } from '../+state/content-browser.selectors';

@Injectable({ providedIn: 'root' })
export class ContentBrowserFacade {
  filterCategories$ = this.treeViewStore.select(contentBrowserSelectors.getFilterCategories);
  selectedFilterCategories$ = this.treeViewStore.select(contentBrowserSelectors.getSelectedFilterCategories);

  constructor(private treeViewStore: Store<TreeViewState>) {}

  updateSelectedFilters(selection: string[]) {
    this.treeViewStore.dispatch(ContentBrowserActions.updateSelectedFilters({ selection }));
  }

  updateFiltersCategories(selection: any[]) {
    this.treeViewStore.dispatch(
      ContentBrowserActions.loadFilterCategoriesSuccess({ selectionElementChildren: selection })
    );
  }
}
