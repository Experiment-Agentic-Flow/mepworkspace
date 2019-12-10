/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Observable, of } from 'rxjs';
import { hot } from '@nrwl/nx/testing';
import { TestBed } from '@angular/core/testing';
import { NxModule } from '@nrwl/nx';
import { EffectsModule } from '@ngrx/effects';
import { TranslateModule } from '@ngx-translate/core';
import { provideMockStore } from '@ngrx/store/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { using } from 'jasmine-test-cases';

import { PSEffects } from './ps-shell.effects';
import * as actions from '../+state/ps-shell.actions';
import { DataAccessMsdsService } from '@contentselectorworkspacenew/shared/data-access-msds';
import { FiltersService } from '../filters/filters.service';
import { PropertyPipe } from '../product-details/product-property.pipe';
import { ProductSelectorShellComponent } from '../product-selector-shell/product-selector-shell.component';

describe('PSEfects', () => {
  let psEffects: PSEffects;
  let actions$: Observable<any>;

  let state = {
    Filters: {
      categories: [],
      manufacturers: [],
      diameters: [],
      suggestions: [],
      selectedCategory: 'VALVE',
      selectedManufacturers: [],
      selectedDiameter: 0,
      searchedWord: undefined
    },
    Error: {
      error: null
    },
    Products: {
      showHideProductListLoadingScreen: false
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        NxModule.forRoot(),
        EffectsModule.forRoot([]),
        TranslateModule.forRoot()
      ],
      providers: [
        PSEffects,
        DataAccessMsdsService,
        FiltersService,
        provideMockStore({ initialState: state }),
        provideMockActions(() => actions$),
        {
          provide: 'msdsApiUrl',
          useValue: ''
        }
      ]
    });
    psEffects = TestBed.get(PSEffects);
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
    spyOn((psEffects as any).filtersService, 'loadCategories').and.throwError(
      'Error'
    );

    psEffects.loadCategories$.subscribe(expectedResult => {
      expect((expectedResult as any).newError.message).toEqual('Error');
    });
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
    spyOn((psEffects as any).dataService, 'getSuggestionsList').and.throwError(
      'Error'
    );

    psEffects.loadSuggestions$.subscribe(expectedResult => {
      expect((expectedResult as any).newError.message).toEqual('Error');
    });
  });

  using
    .cases(
      [
        actions.loadCategoriesSuccess({
          categories: ['VALVE', 'THREEWAYVALVE']
        }),
        null
      ],
      [actions.changeCategory({ newCategory: 'VALVE' }), null],
      [
        actions.changeManufacturers({
          newManufacturers: ['Belimo', 'Spirax', 'Danfoss']
        }),
        'VALVE'
      ]
    )
    .it('loadDiameters', (actionDispatched, selectedCategory) => {
      state = {
        ...state,
        Filters: { ...state.Filters, selectedCategory }
      };
      actions$ = hot('-a', {
        a: actionDispatched
      });
      spyOn((psEffects as any).dataService, 'getDiameters').and.returnValue(
        of([10, 12, 15.3, 32.8, 65.5])
      );

      expect(psEffects.loadDiameters$).toBeObservable(
        hot('-a', {
          a: actions.loadDiametersSuccess({
            diameters: [10, 12, 15.3, 32.8, 65.5]
          })
        })
      );
    });

  using
    .cases(
      [
        actions.loadCategoriesSuccess({
          categories: ['VALVE', 'THREEWAYVALVE']
        })
      ],
      [actions.changeCategory({ newCategory: 'VALVE' })],
      [
        actions.changeManufacturers({
          newManufacturers: ['Belimo', 'Spirax', 'Danfoss']
        })
      ]
    )
    .it('loadDiameters - throw error', actionDispatched => {
      actions$ = hot('-a', {
        a: actionDispatched
      });
      spyOn((psEffects as any).dataService, 'getDiameters').and.throwError(
        'Error'
      );

      psEffects.loadDiameters$.subscribe(expectedResult => {
        expect((expectedResult as any).newError.message).toEqual('Error');
      });
    });

  using
    .cases(
      [
        actions.loadCategoriesSuccess({
          categories: ['VALVE', 'THREEWAYVALVE']
        }),
        null
      ],
      [actions.changeCategory({ newCategory: 'VALVE' }), null],
      [
        actions.changeDiameter({
          newDiameter: 12
        }),
        'VALVE'
      ]
    )
    .it('loadManufacturers', (actionDispatched, selectedCategory) => {
      state = {
        ...state,
        Filters: { ...state.Filters, selectedCategory }
      };

      actions$ = hot('-a', {
        a: actionDispatched
      });

      const manufacturers = [
        {
          name: 'Belimo',
          id: 'id2',
          productLineList: [
            { id: 'idpl1', name: 'Belimo', manufacturerId: 'id1' }
          ]
        },
        {
          name: 'Spirax',
          id: 'id2',
          productLineList: [
            { id: 'idpl1', name: 'Spirax Sarco', manufacturerId: 'id2' }
          ]
        },
        {
          name: 'Danfoss',
          id: 'id3',
          productLineList: [
            { id: 'idpl1', name: 'Danfoss', manufacturerId: 'id3' }
          ]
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
    .cases(
      [
        actions.loadCategoriesSuccess({
          categories: ['VALVE', 'THREEWAYVALVE']
        })
      ],
      [actions.changeCategory({ newCategory: 'VALVE' })],
      [
        actions.changeDiameter({
          newDiameter: 12
        })
      ]
    )
    .it('loadManufacturers - throw error', actionDispatched => {
      actions$ = hot('-a', {
        a: actionDispatched
      });
      spyOn(
        (psEffects as any).dataService,
        'getManufacturersAndProductLines'
      ).and.throwError('Error');

      psEffects.loadManufacturers$.subscribe(expectedResult => {
        expect((expectedResult as any).newError.message).toEqual('Error');
      });
    });

  using
    .cases(
      [actions.initializeFilters()],
      [actions.changeCategory({ newCategory: 'newCategory' })],
      [actions.changeDiameter({ newDiameter: 12 })],
      [actions.changeManufacturers({ newManufacturers: ['Belimo'] })],
      [actions.changeTextSearch({ newSearchedWord: 'Bel' })]
    )
    .it('productsShowLoading', action => {
      actions$ = hot('-a', {
        a: action
      });

      expect(psEffects.productsShowLoading$).toBeObservable(
        hot('-a', {
          a: actions.showHideProductListLoadingScreen({
            showProductListLoading: true
          })
        })
      );
    });
  using
    .cases(
      [
        true,
        actions.showHideProductListLoadingScreen({
          showProductListLoading: false
        })
      ],
      [false, actions.noOpAction()]
    )
    .it('productsHideLoading', (showLoading, action) => {
      provideMockStore({
        initialState: {
          ...state,
          Products: { ...state.Products, showProductListLoading: showLoading }
        }
      });
      actions$ = hot('-a', {
        a: actions.loadProductsSuccess({ lastLoadedProducts: [] })
      });

      expect(psEffects.productsHideLoading$).toBeObservable(
        hot('-a', {
          a: action
        })
      );
    });

  it('categoriesShowLoading', () => {
    actions$ = hot('-a', {
      a: actions.initializeFilters()
    });

    expect(psEffects.categoriesShowLoading$).toBeObservable(
      hot('-a', {
        a: actions.showHideCategoriesLoadingScreen({
          showCategoriesLoading: true
        })
      })
    );
  });

  it('categoriesHideLoading', () => {
    actions$ = hot('-a', {
      a: actions.loadCategoriesSuccess({ categories: [] })
    });

    expect(psEffects.categoriesHideLoading$).toBeObservable(
      hot('-a', {
        a: actions.showHideCategoriesLoadingScreen({
          showCategoriesLoading: false
        })
      })
    );
  });

  it('manufacturersShowLoading', () => {
    actions$ = hot('-a', {
      a: actions.initializeFilters()
    });

    expect(psEffects.manufacturersShowLoading$).toBeObservable(
      hot('-a', {
        a: actions.showHideManufacturersLoadingScreen({
          showManufacturersLoading: true
        })
      })
    );
  });

  it('manufacturersHideLoading', () => {
    actions$ = hot('-a', {
      a: actions.loadManufacturersSuccess({ manufacturers: [] })
    });

    expect(psEffects.manufacturersHideLoading$).toBeObservable(
      hot('-a', {
        a: actions.showHideManufacturersLoadingScreen({
          showManufacturersLoading: false
        })
      })
    );
  });

  it('diametersShowLoading', () => {
    actions$ = hot('-a', {
      a: actions.initializeFilters()
    });

    expect(psEffects.diametersShowLoading$).toBeObservable(
      hot('-a', {
        a: actions.showHideDiametersLoadingScreen({
          showDiametersLoading: true
        })
      })
    );
  });

  it('diametersHideLoading', () => {
    actions$ = hot('-a', {
      a: actions.loadDiametersSuccess({ diameters: [] })
    });

    expect(psEffects.diametersHideLoading$).toBeObservable(
      hot('-a', {
        a: actions.showHideDiametersLoadingScreen({
          showDiametersLoading: false
        })
      })
    );
  });
});
