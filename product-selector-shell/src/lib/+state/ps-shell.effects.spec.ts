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
import {
  DataAccessMsdsService,
  Value
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { FiltersService } from '../filters/filters.service';
import { StateMocks } from './state.mocks';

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
    .cases([
      actions.loadCategoriesSuccess({
        categories: ['VALVE', 'THREEWAYVALVE']
      }),
      null
    ])
    .it('loadDiameters', (actionDispatched, selectedCategory) => {
      state = {
        ...state,
        Filters: { ...state.Filters, selectedCategory }
      };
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
    .cases([
      actions.loadCategoriesSuccess({
        categories: ['VALVE', 'THREEWAYVALVE']
      }),
      null
    ])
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

  it('setDisableMPropertyOnManufacturersSuccess', () => {
    actions$ = hot('-a', {
      a: actions.changeCategory({ newCategory: 'VALVE' })
    });
    spyOn(
      (psEffects as any).filtersService,
      'setDisableManufacturers'
    ).and.returnValue(of([StateMocks.manufacturer]));

    expect(psEffects.setDisableMPropertyOnManufacturersSuccess$).toBeObservable(
      hot('-a', {
        a: actions.setDisablePropertyOnManufacturersSuccess({
          manufacturers: [StateMocks.manufacturer]
        })
      })
    );
  });

  it('setDisableMPropertyOnManufacturersSuccess - throw error', () => {
    actions$ = hot('-a', {
      a: actions.changeCategory({ newCategory: 'VALVE' })
    });
    spyOn(
      (psEffects as any).filtersService,
      'setDisableManufacturers'
    ).and.throwError('Error');

    psEffects.setDisableMPropertyOnManufacturersSuccess$.subscribe(
      expectedResult => {
        expect((expectedResult as any).newError.message).toEqual('Error');
      }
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
    .it('setDisableMPropertyOnDiametersSuccess', actionDispatched => {
      actions$ = hot('-a', {
        a: actionDispatched
      });
      spyOn(
        (psEffects as any).filtersService,
        'setDisableDiameters'
      ).and.returnValue(of(StateMocks.diameters));

      expect(psEffects.setDisableMPropertyOnDiametersSuccess$).toBeObservable(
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
      'setDisableMPropertyOnDiametersSuccess - throw error',
      actionDispatched => {
        actions$ = hot('-a', {
          a: actionDispatched
        });
        spyOn(
          (psEffects as any).filtersService,
          'setDisableDiameters'
        ).and.throwError('Error');

        psEffects.setDisableMPropertyOnDiametersSuccess$.subscribe(
          expectedResult => {
            expect((expectedResult as any).newError.message).toEqual('Error');
          }
        );
      }
    );
});
