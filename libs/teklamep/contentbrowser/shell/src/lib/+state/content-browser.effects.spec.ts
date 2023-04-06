/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  ContentDataService,
  FilterProperties,
  SearchFilterCategory,
  stringEmpty,
} from '@hcworkspace/teklamep/contentbrowser/util';
import { EffectsModule } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ContentBrowserFacade } from './content-browser.facade';
import { EntityState, TreeViewState } from './content-browser.reducer';
import { ContentBrowserEffects } from './content-browser.effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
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
    Entity: EntityState;
  }>;

  const newValue = 'test_value';
  const newArrayValue = ['t', 'e', 's', 't', '_', 'v', 'a', 'l', 'u', 'e'];
  const newId = 'test_id';
  const newWarning = {
    name: 'warning',
    type: 'warning',
  };
  const error = 'error';
  const testDiscipline = 'discipline';
  const testDisciplines = ['discipline_1', 'discipline_2', 'discipline_3'];
  const testComponentGroup = 'componentGroup';
  const testComponentGroups = ['componentGroup_1', 'componentGroup_2', 'componentGroup_3'];
  const testManufacturer = 'manufacturer';
  const testProductType = 'productType';

  let cbEffects: ContentBrowserEffects;
  let actions$: Observable<any>;

  const testSearchFilterCategory: SearchFilterCategory = {
    id: 'test_id',
    filterKey: undefined,
    filterHeading: undefined,
    filterValue: undefined,
    expanded: false,
    hasChildren: false,
    children: [],
  };

  const testSearchFilterCategoryBreadCrumbsDiscipline: SearchFilterCategory = {
    ...testSearchFilterCategory,
    id: 'discipline_id',
    filterHeading: 'Discipline',
    hasChildren: true,
    children: [
      {
        ...testSearchFilterCategory,
        id: 'test_id_children_1',
        filterHeading: 'discipline',
        hasChildren: true,
        children: [
          {
            ...testSearchFilterCategory,
            id: 'test_id_children_1.1',
            filterHeading: 'discipline',
            hasChildren: true,
            children: [
              {
                ...testSearchFilterCategory,
                id: 'test_id_children_1.1.1',
                filterHeading: 'discipline',
              },
            ],
          },
        ],
      },
    ],
  };

  const testSearchFilterCategoryBreadCrumbsSelectedFiltersDiscipline = {
    ...testSearchFilterCategoryBreadCrumbsDiscipline,
    children: [
      {
        ...testSearchFilterCategoryBreadCrumbsDiscipline.children[0],
        filterHeading: 'Discipline',
      },
    ],
  };

  const testSearchFilterCategoryBreadCrumbsManufacturer: SearchFilterCategory = {
    ...testSearchFilterCategory,
    id: 'manufacturer_id',
    filterHeading: 'Manufacturer',
    hasChildren: true,
    children: [
      {
        ...testSearchFilterCategory,
        id: 'test_id_children_1',
        filterHeading: 'manufacturer',
        hasChildren: true,
        children: [
          {
            ...testSearchFilterCategory,
            id: 'test_id_children_1.1',
            filterHeading: 'manufacturer',
            hasChildren: true,
            children: [
              {
                ...testSearchFilterCategory,
                id: 'test_id_children_1.1.1',
                filterHeading: 'manufacturer',
                hasChildren: true,
                children: [],
              },
            ],
          },
        ],
      },
    ],
  };

  const testSearchFilterCategoryBreadCrumbsSelectedFiltersManufacturer = {
    ...testSearchFilterCategoryBreadCrumbsManufacturer,
    children: [
      {
        ...testSearchFilterCategoryBreadCrumbsManufacturer.children[0],
        filterHeading: 'Manufacturers',
        children: [
          {
            ...testSearchFilterCategoryBreadCrumbsManufacturer.children[0].children[0],
            filterHeading: 'manufacturers',
            children: [
              {
                ...testSearchFilterCategoryBreadCrumbsManufacturer.children[0].children[0].children[0],
                filterHeading: 'manufacturers',
              },
            ],
          },
        ],
      },
    ],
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
    Entity: {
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
        Entity: EntityState;
      }>
    >(Store) as MockStore<{
      error: ErrorState;
      TreeView: TreeViewState;
      Entity: EntityState;
    }>;
    cbEffects = TestBed.inject(ContentBrowserEffects);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('loadForDirectRouting$', () => {
    actions$ = hot('-a-b-c', {
      a: CBActions.loadPreselectedComponentGroupForDirectRouting({
        componentGroup: testComponentGroup,
      }),
      b: CBActions.loadPreselectedManufacturerForDirectRouting({
        manufacturer: testManufacturer,
      }),
      c: CBActions.loadPreselectedProductTypeForDirectRouting({
        productType: testProductType,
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
    const newTestSearchFilterCategory: SearchFilterCategory = {
      ...testSearchFilterCategory,
      children: [
        {
          ...testSearchFilterCategory,
          id: 'e',
          children: [],
        },
      ],
    };
    storeState.setState({
      ...initialState,
      TreeView: {
        ...initialState.TreeView,
        selectedFilterKeys: newArrayValue,
        filterCategories: [newTestSearchFilterCategory],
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
    const newTestSearchFilterCategory: SearchFilterCategory = {
      ...testSearchFilterCategory,
      children: [
        {
          ...testSearchFilterCategory,
          id: 'e',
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
        filterCategories: [newTestSearchFilterCategory],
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
    const newTestSearchFilterCategory: SearchFilterCategory = {
      ...testSearchFilterCategory,
    };

    storeState.setState({
      ...initialState,
      TreeView: {
        ...initialState.TreeView,
        selectedFilterKeys: newArrayValue,
        filterCategories: [newTestSearchFilterCategory],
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
    const newTestSearchFilterCategory: SearchFilterCategory = {
      ...testSearchFilterCategory,
    };
    storeState.setState({
      ...initialState,
      TreeView: {
        ...initialState.TreeView,
        selectedFilterKeys: newArrayValue,
        filterCategories: [newTestSearchFilterCategory],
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

  it('changeEditEntity$ when editEntity does not exists', () => {
    actions$ = hot('-a', {
      a: CBActions.initializeEditMode({ trimbleId: newId }),
    });

    const wrongEditComponent = {
      name: 'wrongEditComponent',
      type: 'warning',
    };

    spyOn((cbEffects as any).contentDataService, 'getComponentById').and.returnValue(of(undefined));

    expect(cbEffects.changeEditEntity$).toBeObservable(
      hot('-a', {
        a: CBActions.changeEditEntityFail({
          errorObject: wrongEditComponent,
          errorType: wrongEditComponent.type,
        }),
      })
    );
  });

  it('changeEditEntity$ - throw error', () => {
    actions$ = hot('-#', {
      a: CBActions.initializeEditMode({ trimbleId: newId }),
    });

    expect(cbEffects.changeEditEntity$).toBeObservable(
      hot('-(a|)', { a: CBActions.changeEditEntityFail({ errorObject: error, errorType: error }) })
    );
  });

  it('changeEditEntityFail$ - display warning', () => {
    actions$ = hot('-a', {
      a: CBActions.changeEditEntityFail({ errorObject: newWarning, errorType: newWarning.type }),
    });

    expect(cbEffects.changeEditEntityFail$).toBeObservable(
      hot('-a', { a: fromSharedState.displayWarning({ newWarning: newWarning }) })
    );
  });

  it('changeEditEntityFail$ - display error', () => {
    actions$ = hot('-a', {
      a: CBActions.changeEditEntityFail({ errorObject: error, errorType: error }),
    });

    expect(cbEffects.changeEditEntityFail$).toBeObservable(
      hot('-a', { a: fromSharedState.displayError({ newError: error }) })
    );
  });

  it('initializeSelectionPageAfterNullEditEntity$', () => {
    actions$ = hot('-a', {
      a: CBActions.changeEditEntityFail({ errorObject: newWarning, errorType: newWarning.type }),
    });

    expect(cbEffects.initializeSelectionPageAfterNullEditEntity$).toBeObservable(
      hot('-a', { a: CBActions.loadManufacturersAndDisciplines() })
    );
  });

  it('selectPropertiesFromEditEntity$', () => {
    actions$ = hot('-a', {
      a: CBActions.changeEditEntity({ editEntity: newValue }),
    });

    spyOn((cbEffects as any).contentDataService, 'getProperty').and.returnValues(
      testDiscipline,
      testComponentGroup,
      testProductType
    );

    expect(cbEffects.selectPropertiesFromEditEntity$).toBeObservable(
      hot('-a', {
        a: CBActions.loadBreadcrumbsForDirectRouting({
          discipline: testDiscipline,
          componentGroup: testComponentGroup,
          productType: testProductType,
        }),
      })
    );
  });

  it('selectPropertiesFromEditEntity$ - throw error', () => {
    actions$ = hot('-#', {
      a: CBActions.changeEditEntity({ editEntity: newValue }),
    });

    expect(cbEffects.selectPropertiesFromEditEntity$).toBeObservable(
      hot('-(a|)', { a: fromSharedState.displayError({ newError: error }) })
    );
  });

  it('changePreselectedManufacturer$', () => {
    actions$ = hot('-a', {
      a: CBActions.loadPreselectedManufacturerForDirectRouting({
        manufacturer: testManufacturer,
      }),
    });

    expect(cbEffects.changePreselectedManufacturer$).toBeObservable(
      hot('-a', {
        a: CBActions.changeFilterPropertiesForDirectRouting({
          filters: {
            manufacturers: [testManufacturer],
            discipline: stringEmpty,
            componentGroup: stringEmpty,
            productType: stringEmpty,
            additionalFilters: [],
          },
        }),
      })
    );
  });

  it('changePreselectedManufacturer$ - throw error', () => {
    actions$ = hot('-#', {
      a: CBActions.loadPreselectedManufacturerForDirectRouting({
        manufacturer: newValue,
      }),
    });

    expect(cbEffects.changePreselectedManufacturer$).toBeObservable(
      hot('-(a|)', { a: fromSharedState.displayError({ newError: error }) })
    );
  });

  it('changePreselectedComponentGroup$', () => {
    actions$ = hot('-a', {
      a: CBActions.loadPreselectedComponentGroupForDirectRouting({
        componentGroup: testComponentGroup,
      }),
    });

    spyOn((cbEffects as any).contentDataService, 'getDisciplinesByComponentGroup').and.returnValue(of(testDisciplines));

    expect(cbEffects.changePreselectedComponentGroup$).toBeObservable(
      hot('-a', {
        a: CBActions.loadBreadcrumbsForDirectRouting({
          discipline: testDisciplines[0],
          componentGroup: testComponentGroup,
          productType: stringEmpty,
        }),
      })
    );
  });

  it('changePreselectedComponentGroup$', () => {
    actions$ = hot('-a', {
      a: CBActions.loadPreselectedComponentGroupForDirectRouting({
        componentGroup: testComponentGroup,
      }),
    });

    spyOn((cbEffects as any).contentDataService, 'getDisciplinesByComponentGroup').and.returnValue(of(undefined));

    expect(cbEffects.changePreselectedComponentGroup$).toBeObservable(
      hot('-a', {
        a: CBActions.loadManufacturersAndDisciplines(),
      })
    );
  });

  it('changePreselectedComponentGroup$ - throw error', () => {
    actions$ = hot('-#', {
      a: CBActions.loadPreselectedComponentGroupForDirectRouting({
        componentGroup: testComponentGroup,
      }),
    });

    expect(cbEffects.changePreselectedComponentGroup$).toBeObservable(
      hot('-(a|)', { a: fromSharedState.displayError({ newError: error }) })
    );
  });

  it('changePreselectedProductType$', () => {
    actions$ = hot('-a', {
      a: CBActions.loadPreselectedProductTypeForDirectRouting({
        productType: testProductType,
      }),
    });

    spyOn((cbEffects as any).contentDataService, 'getDisciplinesByProductType').and.returnValue(of(testDisciplines));
    spyOn((cbEffects as any).contentDataService, 'getComponentGroupsByProductType').and.returnValue(
      of(testComponentGroups)
    );

    expect(cbEffects.changePreselectedProductType$).toBeObservable(
      hot('-a', {
        a: CBActions.loadBreadcrumbsForDirectRouting({
          discipline: testDisciplines[0],
          componentGroup: testComponentGroups[0],
          productType: testProductType,
        }),
      })
    );
  });

  it('changePreselectedProductType$ - throw error', () => {
    actions$ = hot('-#', {
      a: CBActions.loadPreselectedProductTypeForDirectRouting({
        productType: testProductType,
      }),
    });

    expect(cbEffects.changePreselectedProductType$).toBeObservable(
      hot('-(a|)', { a: fromSharedState.displayError({ newError: error }) })
    );
  });

  it('loadBreadcrumbsForDirectRouting$', () => {
    actions$ = hot('-a', {
      a: CBActions.loadBreadcrumbsForDirectRouting({
        discipline: testDiscipline,
        componentGroup: testComponentGroup,
        productType: testProductType,
      }),
    });

    expect(cbEffects.loadBreadcrumbsForDirectRouting$).toBeObservable(
      hot('-a', {
        a: CBActions.changeFilterPropertiesForDirectRouting({
          filters: {
            manufacturers: [],
            discipline: testDiscipline,
            componentGroup: testComponentGroup,
            productType: testProductType,
            additionalFilters: [],
          },
        }),
      })
    );
  });

  it('loadBreadcrumbsDataForDirectRouting$ Discipline', () => {
    storeState.setState({
      ...initialState,
      TreeView: {
        ...initialState.TreeView,
        selectedFilterKeys: newArrayValue,
        filterCategories: [testSearchFilterCategoryBreadCrumbsDiscipline],
      },
    });

    actions$ = hot('-a', {
      a: CBActions.changeFilterPropertiesForDirectRouting({
        filters: {
          manufacturers: [],
          discipline: testDiscipline,
          componentGroup: 'discipline',
          productType: testProductType,
          additionalFilters: [],
        },
      }),
    });

    expect(cbEffects.loadBreadcrumbsDataForDirectRouting$).toBeObservable(
      hot('-a', {
        a: CBActions.loadFilterCategoriesForDirectRoutingSuccess({
          selectionElementChildren: [testSearchFilterCategoryBreadCrumbsDiscipline],
        }),
      })
    );
  });

  it('loadBreadcrumbsDataForDirectRouting$ Manufacturer', () => {
    storeState.setState({
      ...initialState,
      TreeView: {
        ...initialState.TreeView,
        selectedFilterKeys: newArrayValue,
        filterCategories: [testSearchFilterCategoryBreadCrumbsManufacturer],
      },
    });

    actions$ = hot('-a', {
      a: CBActions.changeFilterPropertiesForDirectRouting({
        filters: {
          manufacturers: ['manufacturer', 'manufecturer_2'],
          discipline: undefined,
          componentGroup: 'manufacturer',
          productType: testProductType,
          additionalFilters: [],
        },
      }),
    });

    spyOn((cbEffects as any).contentDataService, 'getInitialData').and.returnValue(
      of([testSearchFilterCategoryBreadCrumbsManufacturer])
    );
    spyOn((cbEffects as any).contentDataService, 'getManufacturerOrDisciplineFilteredList').and.returnValue(
      of([testSearchFilterCategoryBreadCrumbsManufacturer.children[0].children[0]])
    );
    spyOn((cbEffects as any).contentDataService, 'getComponentGroupFilteredList').and.returnValue(
      of([testSearchFilterCategoryBreadCrumbsManufacturer.children[0].children[0].children[0]])
    );

    expect(cbEffects.loadBreadcrumbsDataForDirectRouting$).toBeObservable(
      hot('-a', {
        a: CBActions.loadFilterCategoriesForDirectRoutingSuccess({
          selectionElementChildren: [testSearchFilterCategoryBreadCrumbsManufacturer],
        }),
      })
    );
  });

  it('loadBreadcrumbsDataForDirectRouting$ - throw error', () => {
    actions$ = hot('-#', {
      a: CBActions.changeFilterPropertiesForDirectRouting({
        filters: {
          manufacturers: [],
          discipline: undefined,
          componentGroup: undefined,
          productType: undefined,
          additionalFilters: [],
        },
      }),
    });

    expect(cbEffects.loadBreadcrumbsDataForDirectRouting$).toBeObservable(
      hot('-(a|)', { a: fromSharedState.displayError({ newError: error }) })
    );
  });

  it('loadBreadcrumbsSelectedFiltersForDirectRouting$ disciplines', () => {
    storeState.setState({
      ...initialState,
      Entity: {
        ...initialState.Entity,
        filters: {
          manufacturers: [],
          discipline: 'Discipline',
          componentGroup: 'discipline',
          productType: 'discipline',
          additionalFilters: [],
        },
      },
    });
    const selectedFilters = ['discipline_id', 'test_id_children_1', 'test_id_children_1.1', 'test_id_children_1.1.1'];

    actions$ = hot('-a', {
      a: CBActions.loadFilterCategoriesForDirectRoutingSuccess({
        selectionElementChildren: [testSearchFilterCategoryBreadCrumbsSelectedFiltersDiscipline],
      }),
    });

    expect(cbEffects.loadBreadcrumbsSelectedFiltersForDirectRouting$).toBeObservable(
      hot('-a', { a: CBActions.updateSelectedFilters({ selection: selectedFilters }) })
    );
  });

  it('loadBreadcrumbsSelectedFiltersForDirectRouting$ manufacturers', () => {
    storeState.setState({
      ...initialState,
      Entity: {
        ...initialState.Entity,
        filters: {
          manufacturers: ['Manufacturers'],
          discipline: undefined,
          componentGroup: 'manufacturers',
          productType: 'manufacturers',
          additionalFilters: [],
        },
      },
    });
    const selectedFilters = ['manufacturer_id', 'test_id_children_1', 'test_id_children_1.1', 'test_id_children_1.1.1'];

    actions$ = hot('-a', {
      a: CBActions.loadFilterCategoriesForDirectRoutingSuccess({
        selectionElementChildren: [testSearchFilterCategoryBreadCrumbsSelectedFiltersManufacturer],
      }),
    });

    expect(cbEffects.loadBreadcrumbsSelectedFiltersForDirectRouting$).toBeObservable(
      hot('-a', { a: CBActions.updateSelectedFilters({ selection: selectedFilters }) })
    );
  });

  it('changeSelectedLevel$ - return SelectedDiscipline', () => {
    const newTestSearchFilterCategory: SearchFilterCategory = {
      ...testSearchFilterCategory,
    };
    const headings = ['Discipline', 'Discipline_2'];

    storeState.setState({
      ...initialState,
      TreeView: {
        ...initialState.TreeView,
        selectedFilterKeys: newArrayValue,
        filterCategories: [newTestSearchFilterCategory],
      },
    });

    actions$ = hot('-a', {
      a: CBActions.updateSelectedFilters({ selection: testSearchFilterCategory }),
    });

    spyOn(StateUtil, 'findHeadingById').and.returnValue(headings);

    expect(cbEffects.changeSelectedLevel$).toBeObservable(
      hot('-a', {
        a: CBActions.changeSelectedDiscipline({
          selected: headings[1],
        }),
      })
    );
  });

  it('changeSelectedLevel$ - return SelectedDiscipline', () => {
    const newTestSearchFilterCategory: SearchFilterCategory = {
      ...testSearchFilterCategory,
    };
    const headings = ['Discipline', 'Discipline_2'];

    storeState.setState({
      ...initialState,
      TreeView: {
        ...initialState.TreeView,
        selectedFilterKeys: newArrayValue,
        filterCategories: [newTestSearchFilterCategory],
      },
    });

    actions$ = hot('-a', {
      a: CBActions.updateSelectedFilters({ selection: testSearchFilterCategory }),
    });

    spyOn(StateUtil, 'findHeadingById').and.returnValue(headings);

    expect(cbEffects.changeSelectedLevel$).toBeObservable(
      hot('-a', {
        a: CBActions.changeSelectedManufacturer({
          selected: [headings[1]],
        }),
      })
    );
  });
});
