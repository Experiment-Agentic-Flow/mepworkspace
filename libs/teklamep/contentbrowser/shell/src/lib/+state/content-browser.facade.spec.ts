/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ContentBrowserFacade } from './content-browser.facade';
import { TreeViewState } from './content-browser.reducer';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import { FilterProperties, SearchFilterCategory } from '@hcworkspace/teklamep/contentbrowser/util';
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

  it('updateFilters', () => {
    const changedValue: FilterProperties = {
      manufacturers: [],
      productType: 'productType',
      discipline: 'discipline',
      componentGroup: 'componentGroup',
      additionalFilters: [],
    };

    spyOn(store as any, 'dispatch').and.callFake(() => {});
    facade.updateFilters(changedValue);
    expect((store as any).dispatch).toHaveBeenCalledWith(
      ContentBrowserActions.changeFilterProperties({ filters: changedValue })
    );
  });

  it('createView', () => {
    const filters: FilterProperties = {
      manufacturers: [],
      productType: 'productType',
      discipline: 'discipline',
      componentGroup: 'componentGroup',
      additionalFilters: [],
    };

    spyOn(store as any, 'dispatch').and.callFake(() => {});
    facade.createView(filters);
    expect((store as any).dispatch).toHaveBeenCalledWith(ContentBrowserActions.createView({ filters: filters }));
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

  it('InitializeEditMode', () => {
    const trimbleId = 'id';

    spyOn(store as any, 'dispatch').and.callFake(() => {});
    facade.InitializeEditMode(trimbleId);
    expect((store as any).dispatch).toHaveBeenCalledWith(ContentBrowserActions.initializeEditMode({ trimbleId }));
  });

  it('LoadPreselectedComponentGroup', () => {
    const componentGroup = 'id';

    spyOn(store as any, 'dispatch').and.callFake(() => {});
    facade.LoadPreselectedComponentGroup(componentGroup);
    expect((store as any).dispatch).toHaveBeenCalledWith(
      ContentBrowserActions.loadPreselectedComponentGroupForDirectRouting({ componentGroup })
    );
  });

  it('LoadPreselectedProductType', () => {
    const productType = 'id';

    spyOn(store as any, 'dispatch').and.callFake(() => {});
    facade.LoadPreselectedProductType(productType);
    expect((store as any).dispatch).toHaveBeenCalledWith(
      ContentBrowserActions.loadPreselectedProductTypeForDirectRouting({ productType })
    );
  });

  it('LoadPreselectedManufacturer', () => {
    const manufacturer = 'manufacturer';

    spyOn(store as any, 'dispatch').and.callFake(() => {});
    facade.LoadPreselectedManufacturer(manufacturer);
    expect((store as any).dispatch).toHaveBeenCalledWith(
      ContentBrowserActions.loadPreselectedManufacturerForDirectRouting({ manufacturer })
    );
  });
});
