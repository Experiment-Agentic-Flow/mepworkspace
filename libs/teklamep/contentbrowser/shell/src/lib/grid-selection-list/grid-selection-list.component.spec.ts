/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { GridSelectionListComponent } from './grid-selection-list.component';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TreeViewState } from '../+state/content-browser.reducer';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { Store } from '@ngrx/store';
import { using } from 'jasmine-test-cases';
import { ErrorState } from '@hcworkspace/teklamep/shared/state';

describe('GridSelectionListComponent', () => {
  let component: GridSelectionListComponent;
  let fixture: ComponentFixture<GridSelectionListComponent>;
  let contentBrowserFacade: ContentBrowserFacade;
  let store: MockStore<{
    TreeView: TreeViewState;
    Error: ErrorState;
  }>;

  const filtersMock = [
    {
      filterKey: 'manufacturers',
      filterHeading: 'Manufacturer',
      filterValue: 'manufacturers',
      hasChildren: true,
      id: 'manufacturer_id',
      children: [
        {
          filterHeading: 'Trimble Generic - Trimble Generic',
          filterKey: 'Trimble Generic - Trimble Generic',
          hasChildren: true,
          filterValue: 'Trimble Generic - Trimble Generic',
          id: 'c2b07b47-1e6a-f00a-81de-7ba6c0a8070f',
        },
        {
          filterHeading: 'Eaton Corporation - Crouse-Hinds',
          filterKey: 'Eaton Corporation - Crouse-Hinds',
          hasChildren: false,
          filterValue: 'Eaton Corporation - Crouse-Hinds',
          id: 'f2dd7512-2ca0-0a9d-2548-8f6899c95259',
        },
      ],
    },
    {
      filterKey: 'categories',
      filterHeading: 'Category',
      filterValue: 'categories',
      hasChildren: true,
      id: 'category_id',
      children: [
        {
          filterHeading: undefined,
          filterKey: undefined,
          hasChildren: undefined,
          filterValue: undefined,
          id: undefined,
        },
        {
          filterHeading: 'Pipe Fittings',
          filterKey: 'Pipe Fittings',
          hasChildren: true,
          filterValue: 'Pipe Fittings',
          id: '696b969b-9fd7-67c6-57ab-02821e5265b3',
        },
      ],
    },
  ];

  const mockedState = {
    Error: {
      error: undefined,
      warning: undefined,
    },
    TreeView: {
      isLoadingFilters: false,
      filterCategories: filtersMock,
      selectedFilterKeys: [],
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GridSelectionListComponent],
      imports: [RouterTestingModule],
      providers: [provideMockStore({ initialState: mockedState })],
    }).compileComponents();
    store = TestBed.inject<Store<{ TreeView: TreeViewState; Error: ErrorState }>>(Store) as MockStore<{
      TreeView: TreeViewState;
      Error: ErrorState;
    }>;
    contentBrowserFacade = TestBed.inject(ContentBrowserFacade) as ContentBrowserFacade;
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GridSelectionListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('initialize filters', () => {
    expect(component.filterCategories).toEqual(filtersMock);
    expect(component.selectedCategoriesIds).toEqual([]);
  });

  it('change filters if a selection is made', () => {
    const selection = [filtersMock[1].id];

    store.setState({
      ...mockedState,
      TreeView: {
        isLoadingFilters: false,
        filterCategories: filtersMock,
        selectedFilterKeys: [filtersMock[1].id],
      },
    });

    expect(component.filterCategories).toEqual(filtersMock[1].children);
    expect(component.selectedCategoriesIds).toEqual(selection);
  });

  using
    .cases(
      [filtersMock, filtersMock[0].id, 1, 0],
      [filtersMock[0].children, filtersMock[0].children[0].id, 1, 0],
      [filtersMock[0].children, filtersMock[0].children[1].id, 1, 1]
    )
    .it('select item', (currentFilters, selectedId, facadeUpdateCalls, routerCalls) => {
      spyOn(contentBrowserFacade, 'updateSelectedFilters');
      spyOn((component as any).router, 'navigate');
      component.filterCategories = currentFilters;

      component.selectItem(selectedId);

      expect(contentBrowserFacade.updateSelectedFilters).toHaveBeenCalledTimes(facadeUpdateCalls);
      expect((component as any).router.navigate).toHaveBeenCalledTimes(routerCalls);
    });

  using
    .cases([{ error: 'errorMock' }, 2], [{ error: undefined }, 0])
    .it('set error', (errorState, expectedDisableCalls) => {
      spyOn(component, 'disableUiInteractions');
      store.setState({
        ...mockedState,
        Error: errorState,
      });

      (component as any).setError();

      expect(component.disableUiInteractions).toHaveBeenCalledTimes(expectedDisableCalls);
    });

  it('disableUiInteractions', () => {
    component.filterCategories = [{ id: 'id', hasChildren: true, filterKey: 'key', filterHeading: 'heading' }];

    component.disableUiInteractions();

    expect(component.filterCategories).toEqual([]);
  });
});
