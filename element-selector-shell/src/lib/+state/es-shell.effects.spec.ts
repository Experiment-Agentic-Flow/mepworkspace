/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ESEffects } from './es-shell.effects';
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { StoreModule, Store } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { UtilsService } from 'libs/es/util/src/lib/utils-service';
import { of, Observable, empty } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot, cold } from '@nrwl/nx/testing';
import * as actions from '../+state/es-shell.actions';
import { categories, MeasureUnit } from '@contentselectorworkspacenew/es/util';
import { provideMockStore } from '@ngrx/store/testing';
import { NxModule } from '@nrwl/nx';

describe('ESEfects', () => {
  let esEffects: ESEffects;
  let actions$: Observable<any>;
  const noDataWarning = false;

  const initialState = {
    TreeView: {
      manufacturers: 'testManufacturers',
      error: 'newValue',
      noContent: noDataWarning,
      showTreeViewLoading: false
    },
    SelectableProperties: {
      selectablePropertiesContent: 'testSelectablePropContent',
      selectablePropertiesHeader: 'testSelectablePropHeader',
      components: [],
      showSelectablePropertiesLoading: false
    },
    Filters: {
      discipline: 'test_discipline',
      fitting: 'test_fitting',
      selectedProductLine: 'test_selectedProductLine'
    },
    TrimbleId: {
      trimbleId: 'test_trimbleId'
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        NxModule.forRoot(),
        EffectsModule.forRoot([])
      ],
      providers: [
        ESEffects,
        UtilsService,
        provideMockStore({ initialState }),
        provideMockActions(() => actions$)
      ]
    });
    esEffects = TestBed.get(ESEffects);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  // fit('loadSelectablePropertiesHeader', () => {
  //   actions$ = of(actions.changeFitting({ newFitting: 'coupling' }));

  //   const result: any[] = [];
  //   esEffects.loadSelectablePropertiesHeader$.subscribe(s => {
  //     result.push(s);
  //   });

  //   expect(esEffects.loadSelectablePropertiesHeader$).toBeDefined();
  //   expect(result.length).toEqual(1);
  // });

  it('loadSelectablePropertiesHeader', () => {
    actions$ = hot('a', {
      a: actions.changeFitting({ newFitting: 'coupling' })
    });

    expect(esEffects.loadSelectablePropertiesHeader$).toBeObservable(
      hot('a', {
        a: actions.loadSelectablePropertiesHeaderSuccess({
          selectablePropertiesHeader: categories.get('coupling')
        })
      })
    );
  });

  it('loadSelectablePropertiesContent', () => {
    actions$ = hot('-a', {
      a: actions.changeProductLine({ newSelectedProductLine: 'Generic' })
    });

    const service = TestBed.get(UtilsService);
    spyOn(service, 'getSelectableProperties').and.returnValue(
      of({ components: [], selectableItems: {} })
    );

    expect(esEffects.loadSelectablePropertiesContent$).toBeObservable(
      hot('-a', {
        a: actions.loadSelectablePropertiesContentSuccess({
          selectablePropertiesContent: {},
          components: [],
          noContent: true
        })
      })
    );
  });

  it('loadSelectablePropertiesContent', () => {
    actions$ = hot('-a', {
      a: actions.changeProductLine({ newSelectedProductLine: 'Generic' })
    });

    const service = TestBed.get(UtilsService);
    spyOn(service, 'getSelectableProperties').and.returnValue(
      of({
        components: [{ id: 'test_id', name: 'test_name' }],
        selectableItems: {
          ['Type']: [
            {
              disabled: false,
              displayValue: 'TypeTest1',
              measureUnit: MeasureUnit.none,
              softSelected: true,
              value: 'test'
            }
          ]
        }
      })
    );

    expect(esEffects.loadSelectablePropertiesContent$).toBeObservable(
      hot('-a', {
        a: actions.loadSelectablePropertiesContentSuccess({
          selectablePropertiesContent: {
            ['Type']: [
              {
                disabled: false,
                displayValue: 'TypeTest1',
                measureUnit: MeasureUnit.none,
                softSelected: true,
                value: 'test'
              }
            ]
          },
          components: [{ id: 'test_id', name: 'test_name' }],
          noContent: false
        })
      })
    );
  });

  it('loadSelectablePropertiesContent', () => {
    actions$ = hot('-a', {
      a: actions.changeProductLine({ newSelectedProductLine: 'Generic' })
    });

    const service = TestBed.get(UtilsService);
    spyOn(service, 'getSelectableProperties').and.returnValue(
      cold('#', {}, 'error!')
    );

    expect(esEffects.loadSelectablePropertiesContent$).toBeObservable(
      hot('-a', {
        a: actions.LoadFail({
          newError: 'error!'
        })
      })
    );
  });
});
