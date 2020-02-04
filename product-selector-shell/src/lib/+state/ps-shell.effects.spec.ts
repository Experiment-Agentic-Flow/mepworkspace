/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Observable, of } from 'rxjs';
import { hot, cold } from '@nrwl/nx/testing';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { using } from 'jasmine-test-cases';

import { PSEffects } from './ps-shell.effects';
import * as actions from '../+state/ps-shell.actions';
import { DataAccessMsdsService } from '@contentselectorworkspacenew/shared/data-access-msds';
import { FiltersService } from '../filters/filters.service';
import { ProductsState, ErrorState, FiltersState } from './ps-shell.reducer';
import { Store } from '@ngrx/store';
import { StateMocks } from './state.mocks';
import { ProductListHelper } from '../product-list/product-list-helper';
import { stringEmpty } from '@contentselectorworkspacenew/ps/util';

describe('PSEffects', () => {
  let psEffects: PSEffects;
  let actions$: Observable<any>;
  let store: MockStore<{
    Filters: FiltersState;
    Error: ErrorState;
    Products: ProductsState;
  }>;

  const mockedState = {
    Filters: {
      categories: [],
      manufacturers: [],
      diameters: [],
      suggestions: [],
      selectedCategory: 'VALVE',
      selectedManufacturers: [],
      selectedDiameter: 0,
      searchedWord: undefined,
      showCategoriesLoadingScreen: false,
      showManufacturersLoadingScreen: false,
      showDiametersLoadingScreen: false,
      error: null
    },
    Error: {
      error: null
    },
    Products: {
      showProductListLoadingScreen: false,
      lastLoadedProducts: [],
      selectedProduct: null,
      editProductQueryResult: null,
      error: null
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        EffectsModule.forRoot([]),
        TranslocoTestingModule
      ],
      providers: [
        PSEffects,
        DataAccessMsdsService,
        FiltersService,
        provideMockStore({ initialState: mockedState }),
        provideMockActions(() => actions$),
        {
          provide: 'msdsApiUrl',
          useValue: stringEmpty
        }
      ]
    });
    psEffects = TestBed.get(PSEffects);
    store = TestBed.get<
      Store<{
        Filters: FiltersState;
        Error: ErrorState;
        Products: ProductsState;
      }>
    >(Store);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('loadCategories', () => {
    actions$ = hot('-a', {
      a: actions.initializeFilters()
    });
    spyOn((psEffects as any).filtersService, 'loadCategories').and.returnValue(
      of(['VALVE', 'THREEWAYVALVE'])
    );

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
    .cases(
      [StateMocks.productQueryResult, StateMocks.productQueryResult],
      [null, null]
    )
    .it('loadProduct', (queryResult, expectedProduct) => {
      actions$ = hot('-a', {
        a: actions.setTrimbleIdEditMode({ trimbleId: '123' })
      });
      spyOn((psEffects as any).dataService, 'getProductById').and.returnValue(
        cold('a', { a: queryResult })
      );
      spyOn(ProductListHelper, 'parseEditProduct').and.returnValue(
        expectedProduct
      );
      expect(psEffects.loadProduct$).toBeObservable(
        hot('-a', {
          a: actions.loadProductSuccess({
            product: expectedProduct
          })
        })
      );
    });

  it('loadProduct - throw error', () => {
    actions$ = hot('-a', {
      a: actions.setTrimbleIdEditMode({ trimbleId: '123' })
    });
    spyOn((psEffects as any).dataService, 'getProductById').and.returnValue(
      cold('#', {}, { message: 'Error', stack: {} })
    );
    expect(psEffects.loadProduct$).toBeObservable(
      hot('-(a|)', {
        a: actions.displayError({ newError: { message: 'Error', stack: {} } })
      })
    );
  });

  using
    .cases(
      [actions.changeCategory({ newCategory: 'newCategory' })],
      [actions.changeDiameter({ newDiameter: 12 })],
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
    spyOn((psEffects as any).dataService, 'getSuggestionsList').and.returnValue(
      of(['VALVE', 'valve 01', 'valve 02'])
    );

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
      spyOn((psEffects as any).dataService, 'getDiameters').and.returnValue(
        of(StateMocks.diametersSet)
      );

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
          productLineList: [
            { id: 'idpl1', name: 'Belimo', manufacturerId: 'id1' }
          ],
          categories: new Set<string>(),
          disabled: false
        },
        {
          name: 'Spirax',
          id: 'id2',
          productLineList: [
            { id: 'idpl1', name: 'Spirax Sarco', manufacturerId: 'id2' }
          ],
          categories: new Set<string>(),
          disabled: false
        },
        {
          name: 'Danfoss',
          id: 'id3',
          productLineList: [
            { id: 'idpl1', name: 'Danfoss', manufacturerId: 'id3' }
          ],
          categories: new Set<string>(),
          disabled: false
        }
      ];

      spyOn(
        (psEffects as any).dataService,
        'getManufacturersAndProductLines'
      ).and.returnValue(of(manufacturers));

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

      spyOn(
        (psEffects as any).dataService,
        'getManufacturersAndProductLines'
      ).and.returnValue(cold('#', {}, { message: 'Error', stack: {} }));

      expect(psEffects.loadManufacturers$).toBeObservable(
        hot('-(a|)', {
          a: actions.displayError({ newError: { message: 'Error', stack: {} } })
        })
      );
    });

  it('setDisableMPropertyOnManufacturersSuccess', () => {
    actions$ = hot('-a', {
      a: actions.changeCategory({ newCategory: 'VALVE' })
    });
    spyOn(
      (psEffects as any).filtersService,
      'setDisableManufacturers'
    ).and.returnValue(of([StateMocks.manufacturer]));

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
      [actions.changeDiameter({ newDiameter: 12 })],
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

  it('setDisablePropertyOnManufacturersSuccess - throw error', () => {
    actions$ = hot('-a', {
      a: actions.changeCategory({ newCategory: 'VALVE' })
    });

    spyOn(
      (psEffects as any).filtersService,
      'setDisableManufacturers'
    ).and.returnValue(cold('#', {}, { message: 'Error', stack: {} }));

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
      ]
    )
    .it('setDisablePropertyOnDiametersSuccess', actionDispatched => {
      actions$ = hot('-a', {
        a: actionDispatched
      });
      spyOn(
        (psEffects as any).filtersService,
        'setDisableDiameters'
      ).and.returnValue(of(StateMocks.diameters));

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
      ]
    )
    .it(
      'setDisablePropertyOnDiametersSuccess - throw error',
      actionDispatched => {
        actions$ = hot('-a', {
          a: actionDispatched
        });

        spyOn(
          (psEffects as any).filtersService,
          'setDisableDiameters'
        ).and.returnValue(cold('#', {}, { message: 'Error', stack: {} }));

        expect(psEffects.setDisablePropertyOnDiametersSuccess$).toBeObservable(
          hot('-(a|)', {
            a: actions.displayError({
              newError: { message: 'Error', stack: {} }
            })
          })
        );
      }
    );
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

  it('manufacturersHideLoadingScreen', () => {
    actions$ = hot('-a', {
      a: actions.loadManufacturersSuccess({ manufacturers: [] })
    });

    expect(psEffects.manufacturersHideLoadingScreen$).toBeObservable(
      hot('-a', {
        a: actions.showHideManufacturersLoadingScreen({
          showManufacturersLoadingScreen: false
        })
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

  it('diametersHideLoadingScreen', () => {
    actions$ = hot('-a', {
      a: actions.loadDiametersSuccess({ diameters: [] })
    });

    expect(psEffects.diametersHideLoadingScreen$).toBeObservable(
      hot('-a', {
        a: actions.showHideDiametersLoadingScreen({
          showDiametersLoadingScreen: false
        })
      })
    );
  });
});
