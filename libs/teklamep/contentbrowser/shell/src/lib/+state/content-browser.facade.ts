/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as ContentBrowserActions from '../+state/content-browser.actions';
import { EntityState, TreeViewState } from './content-browser.reducer';
import { contentBrowserSelectors } from '../+state/content-browser.selectors';
import { SearchFilterCategory } from '@hcworkspace/teklamep/contentbrowser/util';

@Injectable({ providedIn: 'root' })
export class ContentBrowserFacade {
  filterProperties$ = this.entityStore.select(contentBrowserSelectors.getFilters);
  filterCategories$ = this.treeViewStore.select(contentBrowserSelectors.getFilterCategories);
  selectedFilterCategories$ = this.treeViewStore.select(contentBrowserSelectors.getSelectedFilterCategories);
  loadingState$ = this.treeViewStore.select(contentBrowserSelectors.getLoadingState);
  selectedEntity$ = this.entityStore.select(contentBrowserSelectors.getSelectedEntity);

  constructor(private treeViewStore: Store<TreeViewState>, private entityStore: Store<EntityState>) {}

  updateSelectedFilters(selection: string[]) {
    this.treeViewStore.dispatch(ContentBrowserActions.updateSelectedFilters({ selection }));
  }

  updateFiltersCategories(selection: SearchFilterCategory[]) {
    this.treeViewStore.dispatch(
      ContentBrowserActions.loadFilterCategoriesSuccess({
        selectionElementChildren: selection,
      })
    );
  }

  loadManufacturersAndDisciplines(): void {
    this.treeViewStore.dispatch(ContentBrowserActions.loadManufacturersAndDisciplines());
  }

  changeSelectedEntity(selectedEntity: any): void {
    this.entityStore.dispatch(ContentBrowserActions.changeSelectedEntity({ selectedEntity }));
  }

  updateManufacturers(changedValue: string[]): void {
    this.entityStore.dispatch(ContentBrowserActions.changeSelectedManufacturer({ selected: changedValue }));
  }

  updateProductSeries(changedValue: string): void {
    this.entityStore.dispatch(ContentBrowserActions.changeSelectedProductSeries({ selected: changedValue }));
  }

  updateDiameter(changedValue: string): void {
    this.entityStore.dispatch(ContentBrowserActions.changeSelectedDiameter({ selected: changedValue }));
  }
}
