/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as ContentBrowserActions from '../+state/content-browser.actions';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import { EntityState, TreeViewState } from './content-browser.reducer';
import { contentBrowserSelectors } from '../+state/content-browser.selectors';
import { FilterProperties, SearchFilterCategory } from '@hcworkspace/teklamep/contentbrowser/util';
import { ErrorState } from '@hcworkspace/teklamep/shared/state';

@Injectable({ providedIn: 'root' })
export class ContentBrowserFacade {
  filterProperties$ = this.entityStore.select(contentBrowserSelectors.getFilters);
  filterCategories$ = this.treeViewStore.select(contentBrowserSelectors.getFilterCategories);
  selectedFilterCategories$ = this.treeViewStore.select(contentBrowserSelectors.getSelectedFilterCategories);
  loadingState$ = this.treeViewStore.select(contentBrowserSelectors.getLoadingState);
  selectedEntity$ = this.entityStore.select(contentBrowserSelectors.getSelectedEntity);
  editEntity$ = this.entityStore.select(contentBrowserSelectors.getEditEntity);
  isViewCreated$ = this.entityStore.select(contentBrowserSelectors.getViewCreatedStatus);

  constructor(
    private treeViewStore: Store<TreeViewState>,
    private entityStore: Store<EntityState>,
    private errorStore: Store<ErrorState>
  ) {}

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

  resetEditEntity(): void {
    this.entityStore.dispatch(ContentBrowserActions.resetEditEntity());
  }

  updateFilters(filters: FilterProperties): void {
    this.entityStore.dispatch(ContentBrowserActions.changeFilterProperties({ filters }));
  }

  createView(filters: FilterProperties): void {
    this.entityStore.dispatch(ContentBrowserActions.createView({ filters }));
  }

  displayError(error: any): void {
    this.errorStore.dispatch(fromSharedState.displayError({ newError: error }));
  }

  displayWarning(warning: { name: string; type: string }): void {
    this.errorStore.dispatch(fromSharedState.displayWarning({ newWarning: warning }));
  }

  resetErrorsAndWarnings(): void {
    this.errorStore.dispatch(fromSharedState.reset());
  }

  InitializeEditMode(trimbleId: string): void {
    this.entityStore.dispatch(ContentBrowserActions.initializeEditMode({ trimbleId }));
  }

  LoadPreselectedComponentGroup(componentGroup: string): void {
    this.entityStore.dispatch(ContentBrowserActions.loadPreselectedComponentGroupForDirectRouting({ componentGroup }));
  }

  LoadPreselectedProductType(productType: string): void {
    this.entityStore.dispatch(ContentBrowserActions.loadPreselectedProductTypeForDirectRouting({ productType }));
  }

  LoadPreselectedManufacturer(manufacturer: string): void {
    this.entityStore.dispatch(ContentBrowserActions.loadPreselectedManufacturerForDirectRouting({ manufacturer }));
  }
}
