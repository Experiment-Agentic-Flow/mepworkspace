/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ContentDataService, SearchFilterCategory, stringEmpty } from '@hcworkspace/teklamep/contentbrowser/util';
import { EffectsModule } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ContentBrowserFacade } from './content-browser.facade';
import { EntityState, TreeViewState } from './content-browser.reducer';
import { ContentBrowserEffects } from './content-browser.effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import { cold, hot } from 'jasmine-marbles';
import * as CBActions from './content-browser.actions';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import { ErrorState } from '@hcworkspace/teklamep/shared/state';
import { StateUtil } from './state.util';
import { testHelperUtil } from './test-constants.helper';

describe('Content Browser Effects', () => {
  let storeState: MockStore<{
    error: ErrorState;
    TreeView: TreeViewState;
    Entity: EntityState;
  }>;
  let cbEffects: ContentBrowserEffects;
  let actions$: Observable<any>;

  const initialState = {
    error: {
      error: undefined,
      warning: undefined,
    },
    TreeView: {
      isLoadingFilters: false,
      filterCategories: [testHelperUtil.testSearchFilterCategory],
      selectedFilterKeys: [],
    },
    Entity: {
      editEntity: undefined,
      selectedEntity: undefined,
      isViewCreated: false,
      filters: testHelperUtil.testFilterProperties,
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
        componentGroup: testHelperUtil.testComponentGroup,
      }),
      b: CBActions.loadPreselectedManufacturerForDirectRouting({
        manufacturer: testHelperUtil.testManufacturer,
      }),
      c: CBActions.loadPreselectedProductTypeForDirectRouting({
        productType: testHelperUtil.testProductType,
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
        selectionElementChildren: [testHelperUtil.testSearchFilterCategory],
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
      ...testHelperUtil.testSearchFilterCategory,
      children: [
        {
          ...testHelperUtil.testSearchFilterCategory,
          id: 'e',
          children: [],
        },
      ],
    };
    storeState.setState({
      ...initialState,
      TreeView: {
        ...initialState.TreeView,
        selectedFilterKeys: testHelperUtil.newArrayValue,
        filterCategories: [newTestSearchFilterCategory],
      },
    });

    actions$ = hot('-a', {
      a: CBActions.updateSelectedFilters({
        selection: testHelperUtil.newValue,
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

  it('loadFilterCategories$ and return undefined', () => {
    actions$ = hot('-a', {
      a: CBActions.updateSelectedFilters({
        selection: testHelperUtil.newValue,
      }),
    });

    expect(cbEffects.loadFilterCategories$).toBeObservable(
      hot('-a', {
        undefined,
      })
    );
  });

  it('loadFilterCategories$ when the child has also have a child', () => {
    const newTestSearchFilterCategory: SearchFilterCategory = {
      ...testHelperUtil.testSearchFilterCategory,
      children: [
        {
          ...testHelperUtil.testSearchFilterCategory,
          id: 'e',
          hasChildren: true,
          children: [testHelperUtil.testSearchFilterCategory],
        },
      ],
    };
    storeState.setState({
      ...initialState,
      TreeView: {
        ...initialState.TreeView,
        selectedFilterKeys: testHelperUtil.newArrayValue,
        filterCategories: [newTestSearchFilterCategory],
      },
    });

    actions$ = hot('-a', {
      a: CBActions.updateSelectedFilters({
        selection: testHelperUtil.newValue,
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
    actions$ = hot('-#', {}, testHelperUtil.error);

    expect(cbEffects.loadFilterCategories$).toBeObservable(
      hot('-(a|)', { a: fromSharedState.displayError({ newError: testHelperUtil.error }) })
    );
  });

  it('createView$', () => {
    actions$ = hot('-a', {
      a: CBActions.createView({
        filters: testHelperUtil.testFilterProperties,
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
    actions$ = hot('-a-|', {
      a: CBActions.createView({
        filters: null,
      }),
    });

    spyOn((cbEffects as any).contentDataService, 'createView').and.returnValue(cold('#', {}, testHelperUtil.error));

    expect(cbEffects.createView$).toBeObservable(
      hot('-a-|', { a: fromSharedState.displayError({ newError: testHelperUtil.error }) })
    );
  });

  it('loadManufacturersAndCategories$', () => {
    actions$ = hot('-a', {
      a: CBActions.loadManufacturersAndDisciplines(),
    });

    spyOn((cbEffects as any).contentDataService, 'getInitialData').and.returnValue(
      of([testHelperUtil.testSearchFilterCategory])
    );

    expect(cbEffects.loadManufacturersAndCategories$).toBeObservable(
      hot('-a', {
        a: CBActions.loadFilterCategoriesSuccess({
          selectionElementChildren: [testHelperUtil.testSearchFilterCategory],
        }),
      })
    );
  });

  it('loadManufacturersAndCategories$ - throw error', () => {
    actions$ = hot('-a-|', {
      a: CBActions.loadManufacturersAndDisciplines(),
    });

    spyOn((cbEffects as any).contentDataService, 'getInitialData').and.returnValue(cold('#', {}, testHelperUtil.error));

    expect(cbEffects.loadManufacturersAndCategories$).toBeObservable(
      hot('-a-|', { a: fromSharedState.displayError({ newError: testHelperUtil.error }) })
    );
  });

  it('loadDataByLevel$ with no selectedFilter.length', () => {
    actions$ = hot('-a', {
      a: CBActions.updateSelectedFilters({ selection: testHelperUtil.testSearchFilterCategory }),
    });

    expect(cbEffects.loadDataByLevel$).toBeObservable(
      hot('-a', {
        a: CBActions.changeSelectedManufacturerOrDiscipline(),
      })
    );
  });

  it('loadDataByLevel$ with headingList.length equal 2', () => {
    const newTestSearchFilterCategory: SearchFilterCategory = {
      ...testHelperUtil.testSearchFilterCategory,
    };

    storeState.setState({
      ...initialState,
      TreeView: {
        ...initialState.TreeView,
        selectedFilterKeys: testHelperUtil.newArrayValue,
        filterCategories: [newTestSearchFilterCategory],
      },
    });

    actions$ = hot('-a', {
      a: CBActions.updateSelectedFilters({ selection: testHelperUtil.testSearchFilterCategory }),
    });

    spyOn((cbEffects as any).contentDataService, 'getManufacturerOrDisciplineFilteredList').and.returnValue(
      of([testHelperUtil.testSearchFilterCategory])
    );
    spyOn(StateUtil, 'findHeadingById').and.returnValue(['a', 'b']);

    expect(cbEffects.loadDataByLevel$).toBeObservable(
      hot('-a', {
        a: CBActions.loadFilterCategoriesSuccess({
          selectionElementChildren: [testHelperUtil.testSearchFilterCategory],
        }),
      })
    );
  });

  it('loadDataByLevel$ with headingList.length equal 2 - throw error', () => {
    const newTestSearchFilterCategory: SearchFilterCategory = {
      ...testHelperUtil.testSearchFilterCategory,
    };

    storeState.setState({
      ...initialState,
      TreeView: {
        ...initialState.TreeView,
        selectedFilterKeys: testHelperUtil.newArrayValue,
        filterCategories: [newTestSearchFilterCategory],
      },
    });

    actions$ = hot('-a-|', {
      a: CBActions.updateSelectedFilters({ selection: testHelperUtil.testSearchFilterCategory }),
    });

    spyOn((cbEffects as any).contentDataService, 'getManufacturerOrDisciplineFilteredList').and.returnValue(
      cold('#', {}, testHelperUtil.error)
    );

    spyOn(StateUtil, 'findHeadingById').and.returnValue(['a', 'b']);

    expect(cbEffects.loadDataByLevel$).toBeObservable(
      hot('-a-|', { a: fromSharedState.displayError({ newError: testHelperUtil.error }) })
    );
  });

  it('loadDataByLevel$ with headingList.length equal 3', () => {
    const newTestSearchFilterCategory: SearchFilterCategory = {
      ...testHelperUtil.testSearchFilterCategory,
    };
    storeState.setState({
      ...initialState,
      TreeView: {
        ...initialState.TreeView,
        selectedFilterKeys: testHelperUtil.newArrayValue,
        filterCategories: [newTestSearchFilterCategory],
      },
    });

    actions$ = hot('-a', {
      a: CBActions.updateSelectedFilters({ selection: testHelperUtil.testSearchFilterCategory }),
    });

    spyOn((cbEffects as any).contentDataService, 'getComponentGroupFilteredList').and.returnValue(
      of([testHelperUtil.testSearchFilterCategory])
    );
    spyOn(StateUtil, 'findHeadingById').and.returnValue(['a', 'b', 'c']);

    expect(cbEffects.loadDataByLevel$).toBeObservable(
      hot('-a', {
        a: CBActions.loadFilterCategoriesSuccess({
          selectionElementChildren: [testHelperUtil.testSearchFilterCategory],
        }),
      })
    );
  });

  it('loadDataByLevel$ - throw error', () => {
    const newTestSearchFilterCategory: SearchFilterCategory = {
      ...testHelperUtil.testSearchFilterCategory,
    };

    storeState.setState({
      ...initialState,
      TreeView: {
        ...initialState.TreeView,
        selectedFilterKeys: testHelperUtil.newArrayValue,
        filterCategories: [newTestSearchFilterCategory],
      },
    });

    actions$ = hot('-a-|', {
      a: CBActions.updateSelectedFilters({ selection: testHelperUtil.testSearchFilterCategory }),
    });

    spyOn((cbEffects as any).contentDataService, 'getManufacturerOrDisciplineFilteredList').and.returnValue(
      cold('#', {}, testHelperUtil.error)
    );

    spyOn((cbEffects as any).contentDataService, 'getComponentGroupFilteredList').and.returnValue(
      cold('#', {}, testHelperUtil.error)
    );
    spyOn(StateUtil, 'findHeadingById').and.returnValue(['a', 'b', 'c']);

    expect(cbEffects.loadDataByLevel$).toBeObservable(
      hot('-a-|', { a: fromSharedState.displayError({ newError: testHelperUtil.error }) })
    );
  });

  it('loadDataByLevel$ with headingList.length bigger than 3', () => {
    const newTestSearchFilterCategory: SearchFilterCategory = {
      ...testHelperUtil.testSearchFilterCategory,
      id: 'e',
      children: [
        {
          ...testHelperUtil.testSearchFilterCategory,
        },
      ],
    };
    storeState.setState({
      ...initialState,
      TreeView: {
        ...initialState.TreeView,
        selectedFilterKeys: testHelperUtil.newArrayValue,
        filterCategories: [newTestSearchFilterCategory],
      },
    });

    actions$ = hot('-a', {
      a: CBActions.updateSelectedFilters({ selection: testHelperUtil.testSearchFilterCategory }),
    });

    spyOn((cbEffects as any).contentDataService, 'getComponentGroupFilteredList').and.returnValue(
      of([testHelperUtil.testSearchFilterCategory])
    );
    spyOn(StateUtil, 'findHeadingById').and.returnValue(['a', 'b', 'c', 'd']);

    expect(cbEffects.loadDataByLevel$).toBeObservable(
      hot('-a', {
        a: CBActions.loadFilterCategoriesSuccess({
          selectionElementChildren: [testHelperUtil.testSearchFilterCategory],
        }),
      })
    );
  });

  it('changeEditEntity$ when editEntity exists', () => {
    actions$ = hot('-a', {
      a: CBActions.initializeEditMode({ trimbleId: testHelperUtil.newId }),
    });

    spyOn((cbEffects as any).contentDataService, 'getComponentById').and.returnValue(of(testHelperUtil.newValue));

    expect(cbEffects.changeEditEntity$).toBeObservable(
      hot('-a', {
        a: CBActions.changeEditEntity({
          editEntity: testHelperUtil.newValue,
        }),
      })
    );
  });

  it('changeEditEntity$ when editEntity does not exists', () => {
    actions$ = hot('-a', {
      a: CBActions.initializeEditMode({ trimbleId: testHelperUtil.newId }),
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
    actions$ = hot('-a-|', {
      a: CBActions.initializeEditMode({ trimbleId: testHelperUtil.newId }),
    });
    spyOn((cbEffects as any).contentDataService, 'getComponentById').and.returnValue(
      cold('#', {}, testHelperUtil.error)
    );

    expect(cbEffects.changeEditEntity$).toBeObservable(
      hot('-a-|', {
        a: CBActions.changeEditEntityFail({ errorObject: testHelperUtil.error, errorType: testHelperUtil.error }),
      })
    );
  });

  it('changeEditEntity$ - change edit entity fail', () => {
    actions$ = hot('-#', {}, testHelperUtil.error);

    expect(cbEffects.changeEditEntity$).toBeObservable(
      hot('-(a|)', {
        a: CBActions.changeEditEntityFail({ errorObject: testHelperUtil.error, errorType: testHelperUtil.error }),
      })
    );
  });

  it('changeEditEntityFail$ - display warning', () => {
    actions$ = hot('-a', {
      a: CBActions.changeEditEntityFail({
        errorObject: testHelperUtil.newWarning,
        errorType: testHelperUtil.newWarning.type,
      }),
    });

    expect(cbEffects.changeEditEntityFail$).toBeObservable(
      hot('-a', { a: fromSharedState.displayWarning({ newWarning: testHelperUtil.newWarning }) })
    );
  });

  it('changeEditEntityFail$ - display error', () => {
    actions$ = hot('-a', {
      a: CBActions.changeEditEntityFail({ errorObject: testHelperUtil.error, errorType: testHelperUtil.error }),
    });

    expect(cbEffects.changeEditEntityFail$).toBeObservable(
      hot('-a', { a: fromSharedState.displayError({ newError: testHelperUtil.error }) })
    );
  });

  it('initializeSelectionPageAfterNullEditEntity$', () => {
    actions$ = hot('-a', {
      a: CBActions.changeEditEntityFail({
        errorObject: testHelperUtil.newWarning,
        errorType: testHelperUtil.newWarning.type,
      }),
    });

    expect(cbEffects.initializeSelectionPageAfterNullEditEntity$).toBeObservable(
      hot('-a', { a: CBActions.loadManufacturersAndDisciplines() })
    );
  });

  it('selectPropertiesFromEditEntity$', () => {
    actions$ = hot('-a', {
      a: CBActions.changeEditEntity({ editEntity: testHelperUtil.newValue }),
    });

    spyOn((cbEffects as any).contentDataService, 'getProperty').and.returnValues(
      testHelperUtil.testDiscipline,
      testHelperUtil.testComponentGroup,
      testHelperUtil.testProductType
    );

    expect(cbEffects.selectPropertiesFromEditEntity$).toBeObservable(
      hot('-a', {
        a: CBActions.loadBreadcrumbsForDirectRouting({
          discipline: testHelperUtil.testDiscipline,
          componentGroup: testHelperUtil.testComponentGroup,
          productType: testHelperUtil.testProductType,
        }),
      })
    );
  });

  it('selectPropertiesFromEditEntity$ - throw error', () => {
    actions$ = hot('a', {
      a: CBActions.changeEditEntity({ editEntity: testHelperUtil.newValue }),
    });
    spyOn((cbEffects as any).contentDataService, 'getProperty').and.throwError('error');

    expect(cbEffects.selectPropertiesFromEditEntity$).toBeObservable(
      hot('(a|)', { a: fromSharedState.displayError({ newError: new Error('error') }) })
    );
  });

  it('changePreselectedManufacturer$', () => {
    actions$ = hot('-a', {
      a: CBActions.loadPreselectedManufacturerForDirectRouting({
        manufacturer: testHelperUtil.testManufacturer,
      }),
    });

    expect(cbEffects.changePreselectedManufacturer$).toBeObservable(
      hot('-a', {
        a: CBActions.changeFilterPropertiesForDirectRouting({
          filters: {
            manufacturers: [testHelperUtil.testManufacturer],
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
        manufacturer: testHelperUtil.newValue,
      }),
    });

    expect(cbEffects.changePreselectedManufacturer$).toBeObservable(
      hot('-(a|)', { a: fromSharedState.displayError({ newError: testHelperUtil.error }) })
    );
  });

  it('changePreselectedComponentGroup$', () => {
    actions$ = hot('-a', {
      a: CBActions.loadPreselectedComponentGroupForDirectRouting({
        componentGroup: testHelperUtil.testComponentGroup,
      }),
    });

    spyOn((cbEffects as any).contentDataService, 'getDisciplinesByComponentGroup').and.returnValue(
      of(testHelperUtil.testDisciplines)
    );

    expect(cbEffects.changePreselectedComponentGroup$).toBeObservable(
      hot('-a', {
        a: CBActions.loadBreadcrumbsForDirectRouting({
          discipline: testHelperUtil.testDisciplines[0],
          componentGroup: testHelperUtil.testComponentGroup,
          productType: stringEmpty,
        }),
      })
    );
  });

  it('changePreselectedComponentGroup$', () => {
    actions$ = hot('-a', {
      a: CBActions.loadPreselectedComponentGroupForDirectRouting({
        componentGroup: testHelperUtil.testComponentGroup,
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
    actions$ = hot('-a-|', {
      a: CBActions.loadPreselectedComponentGroupForDirectRouting({
        componentGroup: testHelperUtil.testComponentGroup,
      }),
    });
    spyOn((cbEffects as any).contentDataService, 'getDisciplinesByComponentGroup').and.returnValue(
      cold('#', {}, testHelperUtil.error)
    );

    expect(cbEffects.changePreselectedComponentGroup$).toBeObservable(
      hot('-a-|', { a: fromSharedState.displayError({ newError: testHelperUtil.error }) })
    );
  });

  it('changePreselectedProductType$', () => {
    actions$ = hot('-a', {
      a: CBActions.loadPreselectedProductTypeForDirectRouting({
        productType: testHelperUtil.testProductType,
      }),
    });

    spyOn((cbEffects as any).contentDataService, 'getDisciplinesByProductType').and.returnValue(
      of(testHelperUtil.testDisciplines)
    );
    spyOn((cbEffects as any).contentDataService, 'getComponentGroupsByProductType').and.returnValue(
      of(testHelperUtil.testComponentGroups)
    );

    expect(cbEffects.changePreselectedProductType$).toBeObservable(
      hot('-a', {
        a: CBActions.loadBreadcrumbsForDirectRouting({
          discipline: testHelperUtil.testDisciplines[0],
          componentGroup: testHelperUtil.testComponentGroups[0],
          productType: testHelperUtil.testProductType,
        }),
      })
    );
  });

  it('changePreselectedProductType$ - throw error', () => {
    actions$ = hot('-a-|', {
      a: CBActions.loadPreselectedProductTypeForDirectRouting({
        productType: testHelperUtil.testProductType,
      }),
    });

    spyOn((cbEffects as any).contentDataService, 'getDisciplinesByProductType').and.returnValue(
      cold('#', {}, testHelperUtil.error)
    );
    spyOn((cbEffects as any).contentDataService, 'getComponentGroupsByProductType').and.returnValue(
      cold('#', {}, testHelperUtil.error)
    );

    expect(cbEffects.changePreselectedProductType$).toBeObservable(
      hot('-a-|', { a: fromSharedState.displayError({ newError: testHelperUtil.error }) })
    );
  });

  it('loadBreadcrumbsForDirectRouting$', () => {
    actions$ = hot('-a', {
      a: CBActions.loadBreadcrumbsForDirectRouting({
        discipline: testHelperUtil.testDiscipline,
        componentGroup: testHelperUtil.testComponentGroup,
        productType: testHelperUtil.testProductType,
      }),
    });

    expect(cbEffects.loadBreadcrumbsForDirectRouting$).toBeObservable(
      hot('-a', {
        a: CBActions.changeFilterPropertiesForDirectRouting({
          filters: {
            manufacturers: [],
            discipline: testHelperUtil.testDiscipline,
            componentGroup: testHelperUtil.testComponentGroup,
            productType: testHelperUtil.testProductType,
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
        selectedFilterKeys: testHelperUtil.newArrayValue,
        filterCategories: [testHelperUtil.testSearchFilterCategoryBreadCrumbsDiscipline],
      },
    });

    actions$ = hot('-a', {
      a: CBActions.changeFilterPropertiesForDirectRouting({
        filters: {
          manufacturers: [],
          discipline: testHelperUtil.testDiscipline,
          componentGroup: 'discipline',
          productType: testHelperUtil.testProductType,
          additionalFilters: [],
        },
      }),
    });

    expect(cbEffects.loadBreadcrumbsDataForDirectRouting$).toBeObservable(
      hot('-a', {
        a: CBActions.loadFilterCategoriesForDirectRoutingSuccess({
          selectionElementChildren: [testHelperUtil.testSearchFilterCategoryBreadCrumbsDiscipline],
        }),
      })
    );
  });

  it('loadBreadcrumbsDataForDirectRouting$ Manufacturer', () => {
    storeState.setState({
      ...initialState,
      TreeView: {
        ...initialState.TreeView,
        selectedFilterKeys: testHelperUtil.newArrayValue,
        filterCategories: [testHelperUtil.testSearchFilterCategoryBreadCrumbsManufacturer],
      },
    });

    actions$ = hot('-a', {
      a: CBActions.changeFilterPropertiesForDirectRouting({
        filters: {
          manufacturers: ['manufacturer', 'manufecturer_2'],
          discipline: undefined,
          componentGroup: 'manufacturer',
          productType: testHelperUtil.testProductType,
          additionalFilters: [],
        },
      }),
    });

    spyOn((cbEffects as any).contentDataService, 'getInitialData').and.returnValue(
      of([testHelperUtil.testSearchFilterCategoryBreadCrumbsManufacturer])
    );
    spyOn((cbEffects as any).contentDataService, 'getManufacturerOrDisciplineFilteredList').and.returnValue(
      of([testHelperUtil.testSearchFilterCategoryBreadCrumbsManufacturer.children[0].children[0]])
    );
    spyOn((cbEffects as any).contentDataService, 'getComponentGroupFilteredList').and.returnValue(
      of([testHelperUtil.testSearchFilterCategoryBreadCrumbsManufacturer.children[0].children[0].children[0]])
    );

    expect(cbEffects.loadBreadcrumbsDataForDirectRouting$).toBeObservable(
      hot('-a', {
        a: CBActions.loadFilterCategoriesForDirectRoutingSuccess({
          selectionElementChildren: [testHelperUtil.testSearchFilterCategoryBreadCrumbsManufacturer],
        }),
      })
    );
  });

  it('loadBreadcrumbsDataForDirectRouting$ - throw error', () => {
    storeState.setState({
      ...initialState,
      TreeView: {
        ...initialState.TreeView,
        selectedFilterKeys: testHelperUtil.newArrayValue,
        filterCategories: [],
      },
    });

    actions$ = hot('-a-|', {
      a: CBActions.changeFilterPropertiesForDirectRouting({
        filters: {
          manufacturers: ['manufacturer', 'manufecturer_2'],
          discipline: 'discipline',
          componentGroup: 'manufacturer',
          productType: testHelperUtil.testProductType,
          additionalFilters: [],
        },
      }),
    });

    spyOn((cbEffects as any).contentDataService, 'getInitialData').and.returnValue(cold('#', {}, testHelperUtil.error));

    spyOn((cbEffects as any).contentDataService, 'getManufacturerOrDisciplineFilteredList').and.returnValue(
      cold('#', {}, testHelperUtil.error)
    );
    spyOn((cbEffects as any).contentDataService, 'getComponentGroupFilteredList').and.returnValue(
      cold('#', {}, testHelperUtil.error)
    );

    expect(cbEffects.loadBreadcrumbsDataForDirectRouting$).toBeObservable(
      hot('-a-|', { a: fromSharedState.displayError({ newError: testHelperUtil.error }) })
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
        selectionElementChildren: [testHelperUtil.testSearchFilterCategoryBreadCrumbsSelectedFiltersDiscipline],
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
        selectionElementChildren: [testHelperUtil.testSearchFilterCategoryBreadCrumbsSelectedFiltersManufacturer],
      }),
    });

    expect(cbEffects.loadBreadcrumbsSelectedFiltersForDirectRouting$).toBeObservable(
      hot('-a', { a: CBActions.updateSelectedFilters({ selection: selectedFilters }) })
    );
  });

  it('changeSelectedLevel$ - return SelectedDiscipline', () => {
    const newTestSearchFilterCategory: SearchFilterCategory = {
      ...testHelperUtil.testSearchFilterCategory,
    };
    const headings = ['Discipline', 'Discipline_2'];

    storeState.setState({
      ...initialState,
      TreeView: {
        ...initialState.TreeView,
        selectedFilterKeys: testHelperUtil.newArrayValue,
        filterCategories: [newTestSearchFilterCategory],
      },
    });

    actions$ = hot('-a', {
      a: CBActions.updateSelectedFilters({ selection: testHelperUtil.testSearchFilterCategory }),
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

  it('changeSelectedLevel$ - return SelectedManufacturer', () => {
    const newTestSearchFilterCategory: SearchFilterCategory = {
      ...testHelperUtil.testSearchFilterCategory,
    };
    const headings = ['Manufacturer', 'Manufacturer_2'];

    storeState.setState({
      ...initialState,
      TreeView: {
        ...initialState.TreeView,
        selectedFilterKeys: testHelperUtil.newArrayValue,
        filterCategories: [newTestSearchFilterCategory],
      },
    });

    actions$ = hot('-a', {
      a: CBActions.updateSelectedFilters({ selection: testHelperUtil.testSearchFilterCategory }),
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

  it('changeSelectedLevel$ - return SelectedComponentGroup', () => {
    const newTestSearchFilterCategory: SearchFilterCategory = {
      ...testHelperUtil.testSearchFilterCategory,
    };
    const headings = ['ComponentGroup', 'ComponentGroup_2', 'ComponentGroup_3'];

    storeState.setState({
      ...initialState,
      TreeView: {
        ...initialState.TreeView,
        selectedFilterKeys: testHelperUtil.newArrayValue,
        filterCategories: [newTestSearchFilterCategory],
      },
    });

    actions$ = hot('-a', {
      a: CBActions.updateSelectedFilters({ selection: testHelperUtil.testSearchFilterCategory }),
    });

    spyOn(StateUtil, 'findHeadingById').and.returnValue(headings);

    expect(cbEffects.changeSelectedLevel$).toBeObservable(
      hot('-a', {
        a: CBActions.changeSelectedComponentGroup({
          selected: headings[2],
        }),
      })
    );
  });

  it('changeSelectedLevel$ - return SelectedProductType', () => {
    const newTestSearchFilterCategory: SearchFilterCategory = {
      ...testHelperUtil.testSearchFilterCategory,
    };
    const headings = ['SelectedProductType', 'SelectedProductType_2', 'SelectedProductType_3', 'SelectedProductType_4'];

    storeState.setState({
      ...initialState,
      TreeView: {
        ...initialState.TreeView,
        selectedFilterKeys: testHelperUtil.newArrayValue,
        filterCategories: [newTestSearchFilterCategory],
      },
    });

    actions$ = hot('-a', {
      a: CBActions.updateSelectedFilters({ selection: testHelperUtil.testSearchFilterCategory }),
    });

    spyOn(StateUtil, 'findHeadingById').and.returnValue(headings);

    expect(cbEffects.changeSelectedLevel$).toBeObservable(
      hot('-a', {
        a: CBActions.changeSelectedProductType({
          selected: headings[3],
        }),
      })
    );
  });

  it('changeSelectedLevel$ - return SelectedManufacturerOrDiscipline', () => {
    const newTestSearchFilterCategory: SearchFilterCategory = {
      ...testHelperUtil.testSearchFilterCategory,
    };
    const headings = [
      'ManufacturerOrDiscipline',
      'ManufacturerOrDiscipline_2',
      'ManufacturerOrDiscipline_3',
      'ManufacturerOrDiscipline_4',
      'ManufacturerOrDiscipline_5',
    ];

    storeState.setState({
      ...initialState,
      TreeView: {
        ...initialState.TreeView,
        selectedFilterKeys: testHelperUtil.newArrayValue,
        filterCategories: [newTestSearchFilterCategory],
      },
    });

    actions$ = hot('-a', {
      a: CBActions.updateSelectedFilters({ selection: testHelperUtil.testSearchFilterCategory }),
    });

    spyOn(StateUtil, 'findHeadingById').and.returnValue(headings);

    expect(cbEffects.changeSelectedLevel$).toBeObservable(
      hot('-a', {
        a: CBActions.changeSelectedManufacturerOrDiscipline(),
      })
    );
  });

  it('changeSelectedLevel$ - throw error', () => {
    actions$ = hot('-#', {
      a: CBActions.updateSelectedFilters({ selection: testHelperUtil.testSearchFilterCategory }),
    });

    expect(cbEffects.changeSelectedLevel$).toBeObservable(
      hot('-(a|)', { a: fromSharedState.displayError({ newError: testHelperUtil.error }) })
    );
  });

  it('navigateToDetails$', () => {
    actions$ = hot('-a', {
      a: CBActions.changeSelectedProductType({ selected: 'productType' }),
    });

    expect(cbEffects.navigateToDetails$).toBeObservable(
      hot('-a', {
        a: CBActions.resetDetailsFilters(),
      })
    );
  });

  [
    () => cbEffects.createView$,
    () => cbEffects.loadManufacturersAndCategories$,
    () => cbEffects.loadDataByLevel$,
    () => cbEffects.changeEditEntityFail$,
    () => cbEffects.initializeSelectionPageAfterNullEditEntity$,
    () => cbEffects.changePreselectedComponentGroup$,
    () => cbEffects.changePreselectedProductType$,
    () => cbEffects.loadBreadcrumbsForDirectRouting$,
    () => cbEffects.loadBreadcrumbsDataForDirectRouting$,
    () => cbEffects.loadBreadcrumbsSelectedFiltersForDirectRouting$,
  ].forEach((testCase) =>
    it('throw general action error', () => {
      actions$ = hot('-#', {}, testHelperUtil.error);

      expect(testCase()).toBeObservable(
        hot('-(a|)', { a: fromSharedState.displayError({ newError: testHelperUtil.error }) })
      );
    })
  );
});
