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
      searchedWord: undefined,
      error: null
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
    state = {
      Filters: {
        categories: [],
        manufacturers: [],
        diameters: [],
        suggestions: [],
        selectedCategory: 'VALVE',
        selectedManufacturers: [],
        selectedDiameter: 0,
        searchedWord: undefined,
        error: null
      }
    };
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

  it('deselectProduct', () => {
    actions$ = hot('-a', { a: actions.loadProductsSuccess({ products: [] }) });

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
});
