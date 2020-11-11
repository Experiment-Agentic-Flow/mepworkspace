/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Observable, of } from 'rxjs';
import { hot, cold } from '@nrwl/angular/testing';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { using } from 'jasmine-test-cases';
import { Store } from '@ngrx/store';

import { ProductSelectorEffects } from './productselector-shell.effects';
import * as actions from './productselector-shell.actions';
import * as errorUtil from '@hcworkspace/teklamep/shared/utils/error-config';
import { DataAccessMsdsService } from '@hcworkspace/teklamep/shared/data-access-msds';
import { FiltersService } from '../filters/filters.service';
import { ProductsState, ErrorState, FiltersState } from './productselector-shell.reducer';
import { StateMocks } from './state.mocks';
import { ProductHelper } from '../product-list/product-helper';
import { stringEmpty } from '@hcworkspace/teklamep/productselector/util';

describe('PSEffects', () => {
  let psEffects: ProductSelectorEffects;
  let actions$: Observable<any>;
  let store: MockStore<{
    Filters: FiltersState;
    Error: ErrorState;
    Products: ProductsState;
  }>;
  let service: DataAccessMsdsService;

  const mockedState = {
    Filters: {
      categories: [],
      manufacturers: [],
      diameters: [],
      suggestions: [],
      selectedCategory: 'VALVE',
      selectedManufacturers: [],
      selectedDiameter: '0',
      searchedWord: undefined,
      showCategoriesLoadingScreen: false,
      showManufacturersLoadingScreen: false,
      showDiametersLoadingScreen: false,
      error: null,
      areFiltersDisabled: false
    },
    Error: {
      error: null,
      warning: null
    },
    Products: {
      showProductListLoadingScreen: false,
      lastLoadedProducts: [],
      selectedProduct: null,
      editProduct: null,
      error: null
    }
  };

  const error = 'Error';
  const warning = 'Warning';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, EffectsModule.forRoot([]), TranslocoTestingModule],
      providers: [
        ProductSelectorEffects,
        DataAccessMsdsService,
        FiltersService,
        provideMockStore({ initialState: mockedState }),
        provideMockActions(() => actions$),
        {
          provide: 'msdsApiUrl',
          useValue: stringEmpty
        },
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false }
          }
        }
      ]
    });
    psEffects = TestBed.inject(ProductSelectorEffects);
    store = TestBed.inject<
      Store<{
        Filters: FiltersState;
        Error: ErrorState;
        Products: ProductsState;
      }>
    >(Store) as MockStore<{
      Filters: FiltersState;
      Error: ErrorState;
      Products: ProductsState;
    }>;
    service = TestBed.inject(DataAccessMsdsService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  using
    .cases(
      [actions.loadProductFail({ errorObject: {}, errorType: '' })],
      [actions.loadProductSuccess({ product: StateMocks.product })]
    )
    .it('initializeFilters', action => {
      actions$ = hot('-a', {
        a: action
      });

      expect(psEffects.initializeFilters$).toBeObservable(
        hot('-a', {
          a: actions.initializeFilters()
        })
      );
    });

  it('loadCategories', () => {
    actions$ = hot('-a', {
      a: actions.initializeFilters()
    });
    spyOn((psEffects as any).filtersService, 'loadCategories').and.returnValue(of(['VALVE', 'THREEWAYVALVE']));

    expect(psEffects.loadCategories$).toBeObservable(
      hot('-a', {
        a: actions.loadCategoriesSuccess({
          categories: ['VALVE', 'THREEWAYVALVE']
        })
      })
    );
  });

  it('loadCategories - throw error', () => {
    actions$ = hot('-a', {
      a: actions.initializeFilters()
    });

    spyOn((psEffects as any).filtersService, 'loadCategories').and.returnValue(
      cold('#', {}, { message: 'Error', stack: {} })
    );

    expect(psEffects.loadCategories$).toBeObservable(
      hot('-(a|)', {
        a: actions.displayError({ newError: { message: 'Error', stack: {} } })
      })
    );
  });

  using
    .cases([
      { id: '46365c0c-9c48-49c4-a3d2-6db6165399a9', catalogArticle: {} },
      { id: '46365c0c-9c48-49c4-a3d2-6db6165399a9', catalogArticle: {} }
    ])
    .it('loadProduct$', (product, editComponent) => {
      actions$ = hot('-a', {
        a: actions.loadEditProduct({
          trimbleId: '46365c0c-9c48-49c4-a3d2-6db6165399a9'
        })
      });
      spyOn(service, 'getProductById').and.returnValue(of(product));
      spyOn(ProductHelper, 'parseEditProduct').and.returnValue(of(product));

      expect(psEffects.loadProduct$).toBeObservable(
        hot('-a', {
          a: actions.loadProductSuccess({
            product: editComponent
          })
        })
      );
    });

  using.cases([null], [undefined]).it('loadEditComponentNullOrUndefined$', product => {
    actions$ = hot('-a', {
      a: actions.loadEditProduct({
        trimbleId: '46365c0c-9c48-49c4-a3d2-6db6165399a9'
      })
    });
    spyOn(service, 'getProductById').and.returnValue(of(product));
    spyOn(ProductHelper, 'parseEditProduct').and.returnValue(of(product));

    expect(psEffects.loadProduct$).toBeObservable(
      hot('-a', {
        a: actions.loadProductFail({
          errorObject: errorUtil.wrongEditComponent,
          errorType: errorUtil.warningType
        })
      })
    );
  });

  it('loadEditComponent$ - throw error', () => {
    actions$ = hot('-a', {
      a: actions.loadEditProduct({ trimbleId: 'test' })
    });

    spyOn(service, 'getProductById').and.returnValue(cold('#', {}, error));

    expect(psEffects.loadProduct$).toBeObservable(
      hot('-(a|)', {
        a: actions.loadProductFail({
          errorObject: error,
          errorType: errorUtil.errorType
        })
      })
    );
  });

  using
    .cases(
      [
        actions.loadProductFail({
          errorObject: error,
          errorType: errorUtil.errorType
        }),
        actions.displayError({
          newError: error
        })
      ],
      [
        actions.loadProductFail({
          errorObject: { name: warning, type: errorUtil.warningType },
          errorType: errorUtil.warningType
        }),
        actions.displayWarning({
          newWarning: { name: warning, type: errorUtil.warningType }
        })
      ]
    )
    .it('loadEditComponentFailError$', (action, expectedAction) => {
      actions$ = hot('a', {
        a: action
      });

      expect(psEffects.loadProductFail$).toBeObservable(
        hot('a', {
          a: expectedAction
        })
      );
    });

  using
    .cases(
      [actions.changeCategory({ newCategory: 'newCategory' })],
      [actions.changeDiameter({ newDiameter: '12' })],
      [actions.changeManufacturers({ newManufacturers: ['Belimo'] })],
      [actions.changeTextSearch({ newSearchedWord: 'Bel' })]
    )
    .it('deselectProduct', action => {
      actions$ = hot('-a', {
        a: action
      });

      expect(psEffects.deselectProduct$).toBeObservable(
        hot('-a', { a: actions.selectProduct({ selectedProduct: null }) })
      );
    });

  it('loadSuggestions', () => {
    actions$ = hot('-a', {
      a: actions.changeTextSearch({ newSearchedWord: 'va' })
    });
    spyOn((psEffects as any).dataService, 'getSuggestionsList').and.returnValue(of(['VALVE', 'valve 01', 'valve 02']));

    expect(psEffects.loadSuggestions$).toBeObservable(
      hot('-a', {
        a: actions.loadSuggestionsSuccess({
          suggestions: ['VALVE', 'valve 01', 'valve 02']
        })
      })
    );
  });

  it('loadSuggestions - throw error', () => {
    actions$ = hot('-a', {
      a: actions.changeTextSearch({ newSearchedWord: 'va' })
    });

    spyOn((psEffects as any).dataService, 'getSuggestionsList').and.returnValue(
      cold('#', {}, { message: 'Error', stack: {} })
    );

    expect(psEffects.loadSuggestions$).toBeObservable(
      hot('-(a|)', {
        a: actions.displayError({ newError: { message: 'Error', stack: {} } })
      })
    );
  });

  using
    .cases([
      actions.loadCategoriesSuccess({
        categories: ['VALVE', 'THREEWAYVALVE']
      }),
      null
    ])
    .it('loadDiameters', (actionDispatched, selectedCategory) => {
      store.setState({
        ...mockedState,
        Filters: { ...mockedState.Filters, selectedCategory }
      });
      actions$ = hot('-a', {
        a: actionDispatched
      });
      spyOn((psEffects as any).dataService, 'getDiameters').and.returnValue(of(StateMocks.diametersSet));

      expect(psEffects.loadDiameters$).toBeObservable(
        hot('-a', {
          a: actions.loadDiametersSuccess({
            diameters: StateMocks.diametersSet
          })
        })
      );
    });

  using
    .cases([
      actions.loadCategoriesSuccess({
        categories: ['VALVE', 'THREEWAYVALVE']
      })
    ])
    .it('loadDiameters - throw error', actionDispatched => {
      actions$ = hot('-a', {
        a: actionDispatched
      });

      spyOn((psEffects as any).dataService, 'getDiameters').and.returnValue(
        cold('#', {}, { message: 'Error', stack: {} })
      );

      expect(psEffects.loadDiameters$).toBeObservable(
        hot('-(a|)', {
          a: actions.displayError({ newError: { message: 'Error', stack: {} } })
        })
      );
    });

  using
    .cases([
      actions.loadCategoriesSuccess({
        categories: ['VALVE', 'THREEWAYVALVE']
      }),
      null
    ])
    .it('loadManufacturers', (actionDispatched, selectedCategory) => {
      store.setState({
        ...mockedState,
        Filters: { ...mockedState.Filters, selectedCategory }
      });

      actions$ = hot('-a', {
        a: actionDispatched
      });

      const manufacturers = [
        {
          name: 'Belimo',
          id: 'id2',
          productLineList: [{ id: 'idpl1', name: 'Belimo', manufacturerId: 'id1' }],
          categories: new Set<string>(),
          disabled: false
        },
        {
          name: 'Spirax',
          id: 'id2',
          productLineList: [{ id: 'idpl1', name: 'Spirax Sarco', manufacturerId: 'id2' }],
          categories: new Set<string>(),
          disabled: false
        },
        {
          name: 'Danfoss',
          id: 'id3',
          productLineList: [{ id: 'idpl1', name: 'Danfoss', manufacturerId: 'id3' }],
          categories: new Set<string>(),
          disabled: false
        }
      ];

      spyOn((psEffects as any).dataService, 'getManufacturersAndProductLines').and.returnValue(of(manufacturers));

      expect(psEffects.loadManufacturers$).toBeObservable(
        hot('-a', {
          a: actions.loadManufacturersSuccess({
            manufacturers
          })
        })
      );
    });

  using
    .cases([
      actions.loadCategoriesSuccess({
        categories: ['VALVE', 'THREEWAYVALVE']
      })
    ])
    .it('loadManufacturers - throw error', actionDispatched => {
      actions$ = hot('-a', {
        a: actionDispatched
      });

      spyOn((psEffects as any).dataService, 'getManufacturersAndProductLines').and.returnValue(
        cold('#', {}, { message: 'Error', stack: {} })
      );

      expect(psEffects.loadManufacturers$).toBeObservable(
        hot('-(a|)', {
          a: actions.displayError({ newError: { message: 'Error', stack: {} } })
        })
      );
    });

  using
    .cases([actions.changeCategory({ newCategory: 'VALVE' })], [actions.filterManufacturersDisabledStatus()])
    .it('setDisableMPropertyOnManufacturersSuccess', actionDispatched => {
      actions$ = hot('-a', {
        a: actionDispatched
      });
      spyOn((psEffects as any).filtersService, 'setDisableManufacturers').and.returnValue(
        of([StateMocks.manufacturer])
      );

      expect(psEffects.setDisablePropertyOnManufacturersSuccess$).toBeObservable(
        hot('-a', {
          a: actions.setDisablePropertyOnManufacturersSuccess({
            manufacturers: [StateMocks.manufacturer]
          })
        })
      );
    });

  using
    .cases(
      [actions.initializeFilters()],
      [actions.changeCategory({ newCategory: 'newCategory' })],
      [actions.changeDiameter({ newDiameter: '12' })],
      [actions.changeManufacturers({ newManufacturers: ['Belimo'] })],
      [actions.changeTextSearch({ newSearchedWord: 'Bel' })]
    )
    .it('productsShowLoadingScreen', action => {
      actions$ = hot('-a', {
        a: action
      });

      expect(psEffects.productsShowLoadingScreen$).toBeObservable(
        hot('-a', {
          a: actions.showHideProductListLoadingScreen({
            showProductListLoadingScreen: true
          })
        })
      );
    });

  using
    .cases(
      [
        true,
        actions.showHideProductListLoadingScreen({
          showProductListLoadingScreen: false
        })
      ],
      [false, actions.noOpAction()]
    )
    .it('productsHideLoadingScreen', (showLoadingScreen, action) => {
      store.setState({
        ...mockedState,
        Products: {
          ...mockedState.Products,
          showProductListLoadingScreen: showLoadingScreen
        }
      });
      actions$ = hot('-a', {
        a: actions.loadProductsSuccess({ lastLoadedProducts: [] })
      });

      expect(psEffects.productsHideLoadingScreen$).toBeObservable(
        hot('-a', {
          a: action
        })
      );
    });

  it('categoriesShowLoadingScreen', () => {
    actions$ = hot('-a', {
      a: actions.initializeFilters()
    });

    expect(psEffects.categoriesShowLoadingScreen$).toBeObservable(
      hot('-a', {
        a: actions.showHideCategoriesLoadingScreen({
          showCategoriesLoadingScreen: true
        })
      })
    );
  });

  using
    .cases([actions.changeCategory({ newCategory: 'VALVE' })], [actions.filterManufacturersDisabledStatus()])
    .it('setDisablePropertyOnManufacturersSuccess - throw error', actionDispatched => {
      actions$ = hot('-a', {
        a: actionDispatched
      });

      spyOn((psEffects as any).filtersService, 'setDisableManufacturers').and.returnValue(
        cold('#', {}, { message: 'Error', stack: {} })
      );

      expect(psEffects.setDisablePropertyOnManufacturersSuccess$).toBeObservable(
        hot('-(a|)', {
          a: actions.displayError({ newError: { message: 'Error', stack: {} } })
        })
      );
    });

  using
    .cases(
      [actions.changeCategory({ newCategory: 'VALVE' })],
      [
        actions.changeManufacturers({
          newManufacturers: ['Belimo']
        })
      ],
      [actions.filterDiametersDisabledStatus()]
    )
    .it('setDisablePropertyOnDiametersSuccess', actionDispatched => {
      actions$ = hot('-a', {
        a: actionDispatched
      });
      spyOn((psEffects as any).filtersService, 'setDisableDiameters').and.returnValue(of(StateMocks.diameters));

      expect(psEffects.setDisablePropertyOnDiametersSuccess$).toBeObservable(
        hot('-a', {
          a: actions.setDisablePropertyOnDiametersSuccess({
            diameters: StateMocks.diameters
          })
        })
      );
    });

  using
    .cases(
      [actions.changeCategory({ newCategory: 'VALVE' })],
      [
        actions.changeManufacturers({
          newManufacturers: ['Belimo']
        })
      ],
      [actions.filterDiametersDisabledStatus()]
    )
    .it('setDisablePropertyOnDiametersSuccess - throw error', actionDispatched => {
      actions$ = hot('-a', {
        a: actionDispatched
      });

      spyOn((psEffects as any).filtersService, 'setDisableDiameters').and.returnValue(
        cold('#', {}, { message: 'Error', stack: {} })
      );

      expect(psEffects.setDisablePropertyOnDiametersSuccess$).toBeObservable(
        hot('-(a|)', {
          a: actions.displayError({
            newError: { message: 'Error', stack: {} }
          })
        })
      );
    });
  it('categoriesHideLoadingScreen', () => {
    actions$ = hot('-a', {
      a: actions.loadCategoriesSuccess({ categories: [] })
    });

    expect(psEffects.categoriesHideLoadingScreen$).toBeObservable(
      hot('-a', {
        a: actions.showHideCategoriesLoadingScreen({
          showCategoriesLoadingScreen: false
        })
      })
    );
  });

  it('manufacturersShowLoadingScreen', () => {
    actions$ = hot('-a', {
      a: actions.initializeFilters()
    });

    expect(psEffects.manufacturersShowLoadingScreen$).toBeObservable(
      hot('-a', {
        a: actions.showHideManufacturersLoadingScreen({
          showManufacturersLoadingScreen: true
        })
      })
    );
  });

  using
    .cases(
      ['testCategory', actions.filterManufacturersDisabledStatus()],
      [
        undefined,
        actions.showHideManufacturersLoadingScreen({
          showManufacturersLoadingScreen: false
        })
      ],
      [
        '',
        actions.showHideManufacturersLoadingScreen({
          showManufacturersLoadingScreen: false
        })
      ]
    )
    .it('manufacturersHideLoadingScreen', (selectedCategory, expectedAction) => {
      store.setState({
        ...mockedState,
        Filters: { ...mockedState.Filters, selectedCategory }
      });
      actions$ = hot('-a', {
        a: actions.loadManufacturersSuccess({ manufacturers: [] })
      });

      expect(psEffects.manufacturersHideLoadingScreen$).toBeObservable(
        hot('-a', {
          a: expectedAction
        })
      );
    });

  it('diametersShowLoadingScreen', () => {
    actions$ = hot('-a', {
      a: actions.initializeFilters()
    });

    expect(psEffects.diametersShowLoadingScreen$).toBeObservable(
      hot('-a', {
        a: actions.showHideDiametersLoadingScreen({
          showDiametersLoadingScreen: true
        })
      })
    );
  });

  using
    .cases(
      [undefined, 'testManufacturer', actions.filterDiametersDisabledStatus()],
      ['testCategory', undefined, actions.filterDiametersDisabledStatus()],
      [undefined, [], actions.showHideDiametersLoadingScreen({ showDiametersLoadingScreen: false })],
      [undefined, undefined, actions.showHideDiametersLoadingScreen({ showDiametersLoadingScreen: false })]
    )
    .it('diametersHideLoadingScreen', (selectedCategory, selectedManufacturers, expectedAction) => {
      store.setState({
        ...mockedState,
        Filters: {
          ...mockedState.Filters,
          selectedCategory: selectedCategory,
          selectedManufacturers: selectedManufacturers
        }
      });
      actions$ = hot('-a', {
        a: actions.loadDiametersSuccess({ diameters: [] })
      });

      expect(psEffects.diametersHideLoadingScreen$).toBeObservable(
        hot('-a', {
          a: expectedAction
        })
      );
    });

  it('diametersHideLoadingScreenAfterFilter', () => {
    actions$ = hot('-a', {
      a: actions.filterDiametersDisabledStatus()
    });

    expect(psEffects.diametersHideLoadingScreenAfterFilter$).toBeObservable(
      hot('-a', {
        a: actions.showHideDiametersLoadingScreen({ showDiametersLoadingScreen: false })
      })
    );
  });

  it('manufacturersHideLoadingScreenAfterFilter', () => {
    actions$ = hot('-a', {
      a: actions.filterManufacturersDisabledStatus()
    });

    expect(psEffects.manufacturersHideLoadingScreenAfterFilter$).toBeObservable(
      hot('-a', {
        a: actions.showHideManufacturersLoadingScreen({ showManufacturersLoadingScreen: false })
      })
    );
  });
});
