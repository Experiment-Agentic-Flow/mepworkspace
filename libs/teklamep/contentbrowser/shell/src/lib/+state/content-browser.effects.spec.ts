/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ContentDataService, FilterProperties, SearchFilterCategory } from '@hcworkspace/teklamep/contentbrowser/util';
import { EffectsModule } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ContentBrowserFacade } from './content-browser.facade';
import { EntityState, TreeViewState } from './content-browser.reducer';
import { ContentBrowserEffects } from './content-browser.effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, Observable, of } from 'rxjs';
import { hot } from 'jasmine-marbles';
import * as CBActions from './content-browser.actions';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import { ErrorState } from '@hcworkspace/teklamep/shared/state';
import { StateUtil } from './state.util';

describe('Content Browser Effects', () => {
  let storeState: MockStore<{
    error: ErrorState;
    TreeView: TreeViewState;
    EntityState: EntityState;
  }>;

  const newValue = 'test_value';
  const newArrayValue = ['t', 'e', 's', 't', '_', 'v', 'a', 'l', 'u', 'e'];
  const newId = 'test_id';

  let cbEffects: ContentBrowserEffects;
  let actions$: Observable<any>;
  const error = 'error';

  const testSearchFilterCategory: SearchFilterCategory = {
    id: 'test_id',
    filterKey: undefined,
    filterHeading: undefined,
    filterValue: undefined,
    expanded: false,
    hasChildren: false,
    children: [],
  };

  const testFilterProperties: FilterProperties = {
    manufacturers: [],
    discipline: undefined,
    componentGroup: undefined,
    productType: undefined,
    additionalFilters: [],
  };

  const initialState = {
    error: {
      error: undefined,
      warning: undefined,
    },
    TreeView: {
      isLoadingFilters: false,
      filterCategories: [testSearchFilterCategory],
      selectedFilterKeys: [],
    },
    EntityState: {
      editEntity: undefined,
      selectedEntity: undefined,
      isViewCreated: false,
      filters: testFilterProperties,
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, EffectsModule.forRoot([]), TranslocoTestingModule],
      providers: [
        ContentBrowserEffects,
        // {
        //   provide: ContentDataService,
        //   useValue: {
        //     getComponentById(id: string) {
        //       return of(newValue);
        //     },
        //   },
        // },
        ContentDataService,
        ContentBrowserFacade,
        provideMockStore({ initialState }),
        provideMockActions(() => actions$),
        {
          provide: 'topazV3ApiUrl',
          useValue: '',
        },
        {
          provide: 'predefinedServiceUrl',
          useValue: '',
        },
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false },
          },
        },
      ],
    });
    storeState = TestBed.inject<
      Store<{
        error: ErrorState;
        TreeView: TreeViewState;
        EntityState: EntityState;
      }>
    >(Store) as MockStore<{
      error: ErrorState;
      TreeView: TreeViewState;
      EntityState: EntityState;
    }>;
    cbEffects = TestBed.inject(ContentBrowserEffects);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('loadForDirectRouting$', () => {
    actions$ = hot('-a-b-c', {
      a: CBActions.loadPreselectedComponentGroupForDirectRouting({
        componentGroup: newValue,
      }),
      b: CBActions.loadPreselectedManufacturerForDirectRouting({
        manufacturer: newValue,
      }),
      c: CBActions.loadPreselectedProductTypeForDirectRouting({
        productType: newValue,
      }),
    });

    expect(cbEffects.loadForDirectRouting$).toBeObservable(
      hot('-a-b-c', {
        a: CBActions.updateFilterLoading({
          loadingState: true,
        }),
        b: CBActions.updateFilterLoading({
          loadingState: true,
        }),
        c: CBActions.updateFilterLoading({
          loadingState: true,
        }),
      })
    );
  });

  it('loadFilterCategoriesSuccess$', () => {
    actions$ = hot('-a', {
      a: CBActions.loadFilterCategoriesSuccess({
        selectionElementChildren: [testSearchFilterCategory],
      }),
    });

    expect(cbEffects.loadFilterCategoriesSuccess$).toBeObservable(
      hot('-a', {
        a: CBActions.updateFilterLoading({
          loadingState: false,
        }),
      })
    );
  });

  it('loadFilterCategories$', () => {
    const testSearchFilterCategory2: SearchFilterCategory = {
      id: 'test_id',
      filterKey: undefined,
      filterHeading: undefined,
      filterValue: undefined,
      expanded: false,
      hasChildren: false,
      children: [
        {
          id: 'e',
          filterKey: undefined,
          filterHeading: undefined,
          filterValue: undefined,
          expanded: false,
          hasChildren: false,
          children: [],
        },
      ],
    };

    storeState.setState({
      ...initialState,
      TreeView: {
        ...initialState.TreeView,
        selectedFilterKeys: newArrayValue,
        filterCategories: [testSearchFilterCategory2],
      },
    });

    actions$ = hot('-a', {
      a: CBActions.updateSelectedFilters({
        selection: newValue,
      }),
    });

    expect(cbEffects.loadFilterCategories$).toBeObservable(
      hot('-a', {
        a: CBActions.updateFilterLoading({
          loadingState: true,
        }),
      })
    );
  });

  it('loadFilterCategories$ and return EMPTY', () => {
    actions$ = hot('-a', {
      a: CBActions.updateSelectedFilters({
        selection: newValue,
      }),
    });

    expect(cbEffects.loadFilterCategories$).toBeObservable(hot(''));
  });

  it('loadFilterCategories$ when the child has also have a child', () => {
    const testSearchFilterCategory2: SearchFilterCategory = {
      id: 'test_id',
      filterKey: undefined,
      filterHeading: undefined,
      filterValue: undefined,
      expanded: false,
      hasChildren: false,
      children: [
        {
          id: 'e',
          filterKey: undefined,
          filterHeading: undefined,
          filterValue: undefined,
          expanded: false,
          hasChildren: true,
          children: [testSearchFilterCategory],
        },
      ],
    };

    storeState.setState({
      ...initialState,
      TreeView: {
        ...initialState.TreeView,
        selectedFilterKeys: newArrayValue,
        filterCategories: [testSearchFilterCategory2],
      },
    });

    actions$ = hot('-a', {
      a: CBActions.updateSelectedFilters({
        selection: newValue,
      }),
    });

    expect(cbEffects.loadFilterCategories$).toBeObservable(
      hot('-a', {
        a: CBActions.updateFilterLoading({
          loadingState: false,
        }),
      })
    );
  });

  it('loadFilterCategories$ - throw error', () => {
    actions$ = hot('-#', {
      a: CBActions.updateSelectedFilters({
        selection: null,
      }),
    });

    expect(cbEffects.loadFilterCategories$).toBeObservable(
      hot('-(a|)', { a: fromSharedState.displayError({ newError: error }) })
    );
  });

  it('createView$', () => {
    actions$ = hot('-a', {
      a: CBActions.createView({
        filters: testFilterProperties,
      }),
    });

    spyOn((cbEffects as any).contentDataService, 'createView').and.returnValue(of(''));

    expect(cbEffects.createView$).toBeObservable(
      hot('-a', {
        a: CBActions.createViewSuccess(),
      })
    );
  });

  it('createView$ - throw error', () => {
    actions$ = hot('-#', {
      a: CBActions.createView({
        filters: null,
      }),
    });

    spyOn((cbEffects as any).contentDataService, 'createView').and.throwError(error);

    expect(cbEffects.createView$).toBeObservable(
      hot('-(a|)', { a: fromSharedState.displayError({ newError: error }) })
    );
  });

  it('loadManufacturersAndCategories$', () => {
    actions$ = hot('-a', {
      a: CBActions.loadManufacturersAndDisciplines(),
    });

    spyOn((cbEffects as any).contentDataService, 'getInitialData').and.returnValue(of([testSearchFilterCategory]));

    expect(cbEffects.loadManufacturersAndCategories$).toBeObservable(
      hot('-a', {
        a: CBActions.loadFilterCategoriesSuccess({ selectionElementChildren: [testSearchFilterCategory] }),
      })
    );
  });

  it('loadManufacturersAndCategories$ - throw error', () => {
    actions$ = hot('-#', {
      a: CBActions.loadManufacturersAndDisciplines(),
    });

    spyOn((cbEffects as any).contentDataService, 'getInitialData').and.throwError(error);

    expect(cbEffects.loadManufacturersAndCategories$).toBeObservable(
      hot('-(a|)', { a: fromSharedState.displayError({ newError: error }) })
    );
  });

  it('loadDataByLevel$ with no selectedFilter.length', () => {
    actions$ = hot('-a', {
      a: CBActions.updateSelectedFilters({ selection: testSearchFilterCategory }),
    });

    expect(cbEffects.loadDataByLevel$).toBeObservable(
      hot('-a', {
        a: CBActions.changeSelectedManufacturerOrDiscipline(),
      })
    );
  });

  it('loadDataByLevel$ with headingList.length equal 2', () => {
    const testSearchFilterCategory2: SearchFilterCategory = {
      id: 'test_id',
      filterKey: undefined,
      filterHeading: undefined,
      filterValue: undefined,
      expanded: false,
      hasChildren: false,
      children: [],
    };

    storeState.setState({
      ...initialState,
      TreeView: {
        ...initialState.TreeView,
        selectedFilterKeys: newArrayValue,
        filterCategories: [testSearchFilterCategory2],
      },
    });

    actions$ = hot('-a', {
      a: CBActions.updateSelectedFilters({ selection: testSearchFilterCategory }),
    });

    spyOn((cbEffects as any).contentDataService, 'getManufacturerOrDisciplineFilteredList').and.returnValue(
      of([testSearchFilterCategory])
    );
    spyOn(StateUtil, 'findHeadingById').and.returnValue(['a', 'b']);

    expect(cbEffects.loadDataByLevel$).toBeObservable(
      hot('-a', {
        a: CBActions.loadFilterCategoriesSuccess({
          selectionElementChildren: [testSearchFilterCategory],
        }),
      })
    );
  });

  it('loadDataByLevel$ with headingList.length equal 3', () => {
    const testSearchFilterCategory2: SearchFilterCategory = {
      id: 'test_id',
      filterKey: undefined,
      filterHeading: undefined,
      filterValue: undefined,
      expanded: false,
      hasChildren: false,
      children: [],
    };

    storeState.setState({
      ...initialState,
      TreeView: {
        ...initialState.TreeView,
        selectedFilterKeys: newArrayValue,
        filterCategories: [testSearchFilterCategory2],
      },
    });

    actions$ = hot('-a', {
      a: CBActions.updateSelectedFilters({ selection: testSearchFilterCategory }),
    });

    spyOn((cbEffects as any).contentDataService, 'getComponentGroupFilteredList').and.returnValue(
      of([testSearchFilterCategory])
    );
    spyOn(StateUtil, 'findHeadingById').and.returnValue(['a', 'b', 'c']);

    expect(cbEffects.loadDataByLevel$).toBeObservable(
      hot('-a', {
        a: CBActions.loadFilterCategoriesSuccess({
          selectionElementChildren: [testSearchFilterCategory],
        }),
      })
    );
  });

  //TO DO
  // take a one more time look to why it's failing

  // fit('loadDataByLevel$ with headingList.length equal 2', () => {
  //   const testSearchFilterCategory2: SearchFilterCategory = {
  //     id: 'test_id',
  //     filterKey: undefined,
  //     filterHeading: undefined,
  //     filterValue: undefined,
  //     expanded: false,
  //     hasChildren: false,
  //     children: [
  //       {
  //         id: 'test_id_child',
  //         filterKey: undefined,
  //         filterHeading: undefined,
  //         filterValue: undefined,
  //         expanded: false,
  //         hasChildren: false,
  //         children: [],
  //       },
  //     ],
  //   };

  //   storeState.setState({
  //     ...initialState,
  //     TreeView: {
  //       ...initialState.TreeView,
  //       selectedFilterKeys: newArrayValue,
  //       filterCategories: [testSearchFilterCategory2],
  //     },
  //   });

  //   actions$ = hot('-a', {
  //     a: CBActions.updateSelectedFilters({ selection: testSearchFilterCategory }),
  //   });

  //   expect(cbEffects.loadDataByLevel$).toBeObservable(
  //     hot('-a', {
  //       a: CBActions.loadFilterCategoriesSuccess({
  //         selectionElementChildren: [testSearchFilterCategory],
  //       }),
  //     })
  //   );
  // });

  it('loadDataByLevel$ - throw error', () => {
    actions$ = hot('-#', {
      a: CBActions.updateSelectedFilters({ selection: testSearchFilterCategory }),
    });

    expect(cbEffects.loadManufacturersAndCategories$).toBeObservable(
      hot('-(a|)', { a: fromSharedState.displayError({ newError: error }) })
    );
  });

  it('changeEditEntity$ when editEntity exists', () => {
    actions$ = hot('-a', {
      a: CBActions.initializeEditMode({ trimbleId: newId }),
    });

    spyOn((cbEffects as any).contentDataService, 'getComponentById').and.returnValue(of(newValue));

    expect(cbEffects.changeEditEntity$).toBeObservable(
      hot('-a', {
        a: CBActions.changeEditEntity({
          editEntity: newValue,
        }),
      })
    );
  });

  fit('changeEditEntity$ when editEntity does not exists', () => {
    actions$ = hot('-a', {
      a: CBActions.initializeEditMode({ trimbleId: newId }),
    });

    const wrongEditComponent = {
      name: 'wrongEditComponent',
      type: 'warning',
    };

    spyOn((cbEffects as any).contentDataService, 'getComponentById').and.returnValue(EMPTY);

    expect(cbEffects.changeEditEntity$).toBeObservable(
      hot('-a', {
        a: CBActions.changeEditEntityFail({
          errorObject: wrongEditComponent,
          errorType: wrongEditComponent.type,
        }),
      })
    );
  });
});
