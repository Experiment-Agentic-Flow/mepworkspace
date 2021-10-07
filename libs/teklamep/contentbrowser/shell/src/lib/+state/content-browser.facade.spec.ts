/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ContentBrowserFacade } from './content-browser.facade';
import { TreeViewState } from './content-browser.reducer';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import { SearchFilterCategory } from '@hcworkspace/teklamep/contentbrowser/util';
import * as ContentBrowserActions from '../+state/content-browser.actions';

describe('ContentBrowserFacade', () => {
  let facade: ContentBrowserFacade;
  let store;
  const mockedState = {
    Error: {
      error: undefined,
      warning: undefined,
    },
    TreeView: {
      isLoadingFilters: false,
      filterCategories: [],
      selectedFilterKeys: [],
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideMockStore({ initialState: mockedState })],
    }).compileComponents();
    store = TestBed.inject<Store<{ TreeView: TreeViewState; Error: fromSharedState.ErrorState }>>(Store) as MockStore<{
      TreeView: TreeViewState;
      Error: fromSharedState.ErrorState;
    }>;
    facade = TestBed.inject(ContentBrowserFacade) as ContentBrowserFacade;
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  it('updateSelectedFilters', () => {
    const selection: any = null;

    spyOn(store as any, 'dispatch').and.callFake(() => {});
    facade.updateSelectedFilters(selection);
    expect((store as any).dispatch).toHaveBeenCalledWith(ContentBrowserActions.updateSelectedFilters({ selection }));
  });

  it('updateFiltersCategories', () => {
    const selectionElementChildren: SearchFilterCategory[] = null;

    spyOn(store as any, 'dispatch').and.callFake(() => {});
    facade.updateFiltersCategories(selectionElementChildren);
    expect((store as any).dispatch).toHaveBeenCalledWith(
      ContentBrowserActions.loadFilterCategoriesSuccess({ selectionElementChildren })
    );
  });

  it('loadManufacturersAndDisciplines', () => {
    spyOn(store as any, 'dispatch').and.callFake(() => {});
    facade.loadManufacturersAndDisciplines();
    expect((store as any).dispatch).toHaveBeenCalledWith(ContentBrowserActions.loadManufacturersAndDisciplines());
  });

  it('changeSelectedEntity', () => {
    const selectedEntity = null;

    spyOn(store as any, 'dispatch').and.callFake(() => {});
    facade.changeSelectedEntity(selectedEntity);
    expect((store as any).dispatch).toHaveBeenCalledWith(
      ContentBrowserActions.changeSelectedEntity({ selectedEntity })
    );
  });

  it('updateManufacturers', () => {
    const changedValue: string[] = [];

    spyOn(store as any, 'dispatch').and.callFake(() => {});
    facade.updateManufacturers(changedValue);
    expect((store as any).dispatch).toHaveBeenCalledWith(
      ContentBrowserActions.changeSelectedManufacturer({ selected: changedValue })
    );
  });

  it('updateProductSeries', () => {
    const changedValue: string = null;

    spyOn(store as any, 'dispatch').and.callFake(() => {});
    facade.updateProductSeries(changedValue);
    expect((store as any).dispatch).toHaveBeenCalledWith(
      ContentBrowserActions.changeSelectedProductSeries({ selected: changedValue })
    );
  });

  it('updateDiameter', () => {
    const changedValue: string = null;

    spyOn(store as any, 'dispatch').and.callFake(() => {});
    facade.updateDiameter(changedValue);
    expect((store as any).dispatch).toHaveBeenCalledWith(
      ContentBrowserActions.changeSelectedDiameter({ selected: changedValue })
    );
  });

  it('displayError', () => {
    const error = null;

    spyOn(store as any, 'dispatch').and.callFake(() => {});
    facade.displayError(error);
    expect((store as any).dispatch).toHaveBeenCalledWith(fromSharedState.displayError({ newError: error }));
  });

  it('displayWarning', () => {
    const warning: { name: string; type: string } = { name: 'name', type: 'type' };

    spyOn(store as any, 'dispatch').and.callFake(() => {});
    facade.displayWarning(warning);
    expect((store as any).dispatch).toHaveBeenCalledWith(fromSharedState.displayWarning({ newWarning: warning }));
  });
});
