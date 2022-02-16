/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ElementSelectorEffects } from './elementselector-shell.effects';
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { EffectsModule } from '@ngrx/effects';
import { Observable, of } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot, cold } from 'jasmine-marbles';
import * as actions from './elementselector-shell.actions';
import * as errorUtil from '@hcworkspace/teklamep/shared/utils/error-config';
import {
  pipeFittingsCategories,
  MeasureUnit,
  UtilsService,
  pipeCategories,
  ductCategories,
} from '@hcworkspace/teklamep/elementselector/util';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { using } from 'jasmine-test-cases';
import { DataAccessMsdsService } from '@hcworkspace/teklamep/shared/data-access-msds';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { FiltersService } from '../filters/filters.service';
import { ErrorState } from '@hcworkspace/teklamep/shared/state';
import {
  EditComponentState,
  FiltersState,
  SelectablePropertiesState,
  TreeViewState,
  TrimbleIdState,
} from './elementselector-shell.reducer';
import { Store } from '@ngrx/store';
import { Discipline, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { ContentService } from '@hcworkspace/teklamep/shared/content-service';

describe('ElementSelectorEffects', () => {
  let store: MockStore<{
    Error: ErrorState;
    TreeView: TreeViewState;
    SelectableProperties: SelectablePropertiesState;
    Filters: FiltersState;
    TrimbleId: TrimbleIdState;
    EditComponent: EditComponentState;
  }>;

  let esEffects: ElementSelectorEffects;
  let actions$: Observable<any>;

  const initialState = {
    Error: {
      error: undefined,
      warning: undefined,
    },
    TreeView: {
      manufacturers: [],
      noContent: false,
      showTreeViewLoading: false,
    },
    SelectableProperties: {
      selectablePropertiesContent: {},
      selectablePropertiesHeader: [],
      components: [],
      showSelectablePropertiesLoading: false,
      noContent: false,
    },
    Filters: {
      discipline: 'test_discipline',
      shape: {
        id: 'test_shape',
        name: 'test_shape',
      },
      fitting: 'test_fitting',
      selectedProductLine: 'test_selectedProductLine',
      fittingsList: ['test-fitting'],
      areFiltersDisabled: false,
    },
    TrimbleId: {
      trimbleId: 'test_trimbleId',
    },
    EditComponent: {
      editComponent: undefined,
      isComponentLoading: false,
    },
  };

  const loadSelectablePropertiesResult = {
    components: [{ id: 'test_id', name: 'test_name' }],
    selectableItems: {
      ['Type']: [
        {
          disabled: false,
          displayValue: 'TypeTest1',
          measureUnit: MeasureUnit.none,
          softSelected: true,
          value: 'test',
        },
      ],
    },
  };

  const loadSelectablePropertiesExpectedResult = {
    selectablePropertiesContent: {
      ['Type']: [
        {
          disabled: false,
          displayValue: 'TypeTest1',
          measureUnit: MeasureUnit.none,
          softSelected: true,
          value: 'test',
        },
      ],
    },
    components: [{ id: 'test_id', name: 'test_name' }],
    noContent: false,
  };

  const loadSelectablePropertiesNoContentResult = {
    components: [],
    selectableItems: {},
  };

  const loadSelectablePropertiesNoContentExpectedResult = {
    selectablePropertiesContent: {},
    components: [],
    noContent: true,
  };

  const loadManufacturersEmptyResult = {
    manufacturers: [],
    noContent: true,
  };

  const loadManufacturersResult = {
    manufacturers: [
      {
        id: 'id_test',
        name: 'test',
        productLineList: [],
        categories: undefined,
        disabled: false,
      },
    ],
    noContent: false,
  };

  const error = 'Error';
  const warning = 'Warning';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, EffectsModule.forRoot([]), TranslocoTestingModule],
      providers: [
        ElementSelectorEffects,
        UtilsService,
        FiltersService,
        provideMockStore({ initialState }),
        provideMockActions(() => actions$),
        {
          provide: 'msdsApiUrl',
          useValue: '',
        },
        {
          provide: 'topazV3ApiUrl',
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
    store = TestBed.inject<
      Store<{
        Error: ErrorState;
        TreeView: TreeViewState;
        SelectableProperties: SelectablePropertiesState;
        Filters: FiltersState;
        TrimbleId: TrimbleIdState;
        EditComponent: EditComponentState;
      }>
    >(Store) as MockStore<{
      Error: ErrorState;
      TreeView: TreeViewState;
      SelectableProperties: SelectablePropertiesState;
      Filters: FiltersState;
      TrimbleId: TrimbleIdState;
      EditComponent: EditComponentState;
    }>;
    esEffects = TestBed.inject(ElementSelectorEffects);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  using
    .cases(
      [
        actions.changeDiscipline({ newDiscipline: 'test' }),
        [],
        actions.loadManufacturersSuccess(loadManufacturersEmptyResult),
        false,
        null,
      ],
      [
        actions.loadFittingsSuccess({
          fittingsList: ['bend', 'doubleTee'],
          newFitting: 'bend',
        }),
        [],
        actions.loadManufacturersSuccess(loadManufacturersEmptyResult),
        false,
        null,
      ],
      [
        actions.changeFitting({ newFitting: 'test' }),
        [
          {
            id: 'id_test',
            name: 'test',
            productLineList: [],
            categories: undefined,
            disabled: false,
          },
        ],
        actions.loadManufacturersSuccess(loadManufacturersResult),
        false,
        null,
      ],
      [
        actions.changeFitting({ newFitting: 'test' }),
        [
          {
            id: 'id_test',
            name: 'test',
            productLineList: [],
            categories: undefined,
            disabled: false,
          },
        ],
        actions.loadManufacturersSuccess(loadManufacturersEmptyResult),
        true,
        'test',
      ]
    )
    .it(
      'loadManufacturers$',
      (action, getManufacturersAndProductLinesResult, expectedAction, isComponentLoading, trimbleId) => {
        store.setState({
          ...initialState,
          EditComponent: {
            ...initialState.EditComponent,
            isComponentLoading: isComponentLoading,
          },
        });
        spyOnProperty(UserConfig, 'TrimbleIdForEdit', 'get').and.returnValue(trimbleId);
        actions$ = hot('-a', {
          a: action,
        });
        const service = UserConfig.UseTopazV3 ? TestBed.inject(ContentService) : TestBed.inject(DataAccessMsdsService);

        spyOn(service, 'getManufacturersAndProductLines').and.returnValue(
          cold('b|', { b: getManufacturersAndProductLinesResult })
        );
        expect(esEffects.loadManufacturers$).toBeObservable(
          hot('-a', {
            a: expectedAction,
          })
        );
      }
    );

  it('loadManufacturers$ - throw error', () => {
    actions$ = hot('-a', {
      a: actions.changeFitting({ newFitting: 'test' }),
    });

    const service = UserConfig.UseTopazV3 ? TestBed.inject(ContentService) : TestBed.inject(DataAccessMsdsService);

    spyOn(service, 'getManufacturersAndProductLines').and.returnValue(cold('#', {}, error));

    expect(esEffects.loadManufacturers$).toBeObservable(
      hot('-(a|)', {
        a: actions.displayError({ newError: error }),
      })
    );
  });

  using
    .cases(
      [
        actions.loadFittingsSuccess({
          fittingsList: ['bend', 'doubleTee'],
          newFitting: 'bend',
        }),
      ],
      [actions.changeFitting({ newFitting: 'test' })],
      [actions.changeDiscipline({ newDiscipline: 'test' })]
    )
    .it('treeViewShowLoading$', (action) => {
      actions$ = hot('-a', {
        a: action,
      });

      expect(esEffects.treeViewShowLoading$).toBeObservable(
        hot('-a', {
          a: actions.showTreeViewLoadingScreen({
            showTreeViewLoading: true,
            manufacturers: [],
            noContent: false,
          }),
        })
      );
    });

  it('treeViewHideLoading$', () => {
    actions$ = hot('-a', {
      a: actions.loadManufacturersSuccess({
        manufacturers: [],
        noContent: true,
      }),
    });

    expect(esEffects.treeViewHideLoading$).toBeObservable(
      hot('-a', {
        a: actions.showTreeViewLoadingScreen({
          showTreeViewLoading: false,
          manufacturers: [],
          noContent: false,
        }),
      })
    );
  });

  it('selectablePropertiesShowLoading$', () => {
    actions$ = hot('-a', {
      a: actions.changeProductLine({
        newSelectedProductLine: 'test',
      }),
    });

    expect(esEffects.selectablePropertiesShowLoading$).toBeObservable(
      hot('-a', {
        a: actions.showSelectablePropertiesLoadingScreen({
          showSelectablePropertiesLoading: true,
        }),
      })
    );
  });

  it('selectablePropertiesHideLoading$', () => {
    actions$ = hot('-a', {
      a: actions.loadSelectablePropertiesContentSuccess({
        selectablePropertiesContent: {},
        components: [],
        noContent: true,
      }),
    });

    expect(esEffects.selectablePropertiesHideLoading$).toBeObservable(
      hot('-a', {
        a: actions.showSelectablePropertiesLoadingScreen({
          showSelectablePropertiesLoading: false,
        }),
      })
    );
  });

  using
    .cases(
      [
        loadSelectablePropertiesResult,
        actions.loadSelectablePropertiesContentSuccess(loadSelectablePropertiesExpectedResult),
      ],
      [
        loadSelectablePropertiesNoContentResult,

        actions.loadSelectablePropertiesContentSuccess(loadSelectablePropertiesNoContentExpectedResult),
      ]
    )
    .it('loadSelectablePropertiesContent$', (getSelectablePropertiesResult, expectedEffectResult) => {
      actions$ = hot('-a', {
        a: actions.changeProductLine({ newSelectedProductLine: 'Generic' }),
      });

      const service = TestBed.inject(UtilsService);
      spyOn(service, 'getSelectableProperties').and.returnValue(cold('b|', { b: getSelectablePropertiesResult }));

      expect(esEffects.loadSelectablePropertiesContent$).toBeObservable(hot('-a', { a: expectedEffectResult }));
    });

  it('loadSelectablePropertiesContent - throw error', () => {
    actions$ = hot('-a', {
      a: actions.changeProductLine({ newSelectedProductLine: 'Generic' }),
    });

    const service = TestBed.inject(UtilsService);
    spyOn(service, 'getSelectableProperties').and.returnValue(cold('#', {}, error));

    expect(esEffects.loadSelectablePropertiesContent$).toBeObservable(
      hot('-(a|)', { a: actions.displayError({ newError: error }) })
    );
  });

  using
    .cases(
      [null, 'Tee'],
      [
        UserConfig.UseTopazV3
          ? { product: { class: 'Elbow', type: '-' } }
          : { attributeSets: { item: { data: { category: 'BEND' } } } },
        'bend',
      ]
    )
    .it('loadFittings$', (editComponent, expectedNewFitting) => {
      actions$ = hot('-a', {
        a: actions.initializeFilters({ editComponent }),
      });

      const service = TestBed.inject(FiltersService);
      spyOn(service, 'loadCategories').and.returnValue(
        of({
          categoriesList: ['Bend', 'Double Tee'],
          defaultFitting: 'Tee',
        })
      );

      expect(esEffects.loadFittings$).toBeObservable(
        hot('-a', {
          a: actions.loadFittingsSuccess({
            fittingsList: ['Bend', 'Double Tee'],
            newFitting: expectedNewFitting,
          }),
        })
      );
    });

  it('loadFittings - throw error', () => {
    actions$ = hot('-a', {
      a: actions.initializeFilters({ editComponent: null }),
    });

    const service = TestBed.inject(FiltersService);
    spyOn(service, 'loadCategories').and.returnValue(cold('#', {}, error));

    expect(esEffects.loadFittings$).toBeObservable(hot('-(a|)', { a: actions.displayError({ newError: error }) }));
  });

  using
    .cases(
      [Discipline.Ventilation, 'flowpathrect', ductCategories.get('flowpathrect')],
      [Discipline.Piping, 'flowpath', pipeCategories.get('flowpath')],
      [Discipline.Piping, 'coupling', pipeFittingsCategories.get('coupling')],
      [Discipline.Piping, 'notavalidcategory', pipeFittingsCategories[0]]
    )
    .it('loadSelectablePropertiesHeader$', (discipline, newFitting, expectedCategory) => {
      store.setState({
        ...initialState,
        Filters: {
          ...initialState.Filters,
          discipline: discipline,
        },
      });

      actions$ = hot('a', {
        a: actions.changeFitting({ newFitting }),
      });

      expect(esEffects.loadSelectablePropertiesHeader$).toBeObservable(
        hot('a', {
          a: actions.loadSelectablePropertiesHeaderSuccess({
            selectablePropertiesHeader: expectedCategory,
          }),
        })
      );
    });

  it('loadEditComponent$ - throw error', () => {
    actions$ = hot('-a', {
      a: actions.loadToBeEditedComponent({ id: 'test' }),
    });

    const service = UserConfig.UseTopazV3 ? TestBed.inject(ContentService) : TestBed.inject(DataAccessMsdsService);

    spyOn(service, 'getProductById').and.returnValue(cold('#', {}, error));

    expect(esEffects.loadEditComponent$).toBeObservable(
      hot('-(a|)', {
        a: actions.loadToBeEditedComponentFail({
          errorObject: error,
          errorType: errorUtil.errorType,
        }),
      })
    );
  });

  using
    .cases([
      { id: '46365c0c-9c48-49c4-a3d2-6db6165399a9', catalogArticle: {} },
      { id: '46365c0c-9c48-49c4-a3d2-6db6165399a9', catalogArticle: {} },
    ])
    .it('loadEditComponent$', (product, editComponent) => {
      actions$ = hot('-a', {
        a: actions.loadToBeEditedComponent({
          id: '46365c0c-9c48-49c4-a3d2-6db6165399a9',
        }),
      });

      const service = UserConfig.UseTopazV3 ? TestBed.inject(ContentService) : TestBed.inject(DataAccessMsdsService);
      const utilService = TestBed.inject(UtilsService);
      spyOn(service, 'getProductById').and.returnValue(of(product));
      spyOn(utilService, 'getValidEditComponent').and.returnValue(of(product));
      spyOn(utilService, 'getValidEditComponentTopazV3').and.returnValue(of(product));
      
      expect(esEffects.loadEditComponent$).toBeObservable(
        hot('-a', {
          a: actions.loadToBeEditedComponentSuccess({
            editComponent,
          }),
        })
      );
    });

  using.cases([null], [undefined]).it('loadEditComponentNullOrUndefined$', (product) => {
    actions$ = hot('-a', {
      a: actions.loadToBeEditedComponent({
        id: '46365c0c-9c48-49c4-a3d2-6db6165399a9',
      }),
    });

    const service = UserConfig.UseTopazV3 ? TestBed.inject(ContentService): TestBed.inject(DataAccessMsdsService);
    const utilService = TestBed.inject(UtilsService);
    spyOn(service, 'getProductById').and.returnValue(of(product));
    spyOn(utilService, 'getValidEditComponent').and.returnValue(of(product));
    spyOn(utilService, 'getValidEditComponentTopazV3').and.returnValue(of(product));

    expect(esEffects.loadEditComponent$).toBeObservable(
      hot('-a', {
        a: actions.loadToBeEditedComponentFail({
          errorObject: errorUtil.wrongEditComponent,
          errorType: errorUtil.warningType,
        }),
      })
    );
  });

  using
    .cases(
      [
        actions.loadToBeEditedComponentFail({
          errorObject: error,
          errorType: errorUtil.errorType,
        }),
        actions.displayError({
          newError: error,
        }),
      ],
      [
        actions.loadToBeEditedComponentFail({
          errorObject: { name: warning, type: errorUtil.warningType },
          errorType: errorUtil.warningType,
        }),
        actions.displayWarning({
          newWarning: { name: warning, type: errorUtil.warningType },
        }),
      ]
    )
    .it('loadEditComponentFailError$', (action, expectedAction) => {
      actions$ = hot('a', {
        a: action,
      });

      expect(esEffects.loadEditComponentFail$).toBeObservable(
        hot('a', {
          a: expectedAction,
        })
      );
    });

  using
    .cases(
      [actions.loadToBeEditedComponentSuccess({ editComponent: null })],
      [
        actions.loadToBeEditedComponentFail({
          errorObject: {},
          errorType: errorUtil.errorType,
        }),
      ]
    )
    .it('initializeFilters$', (action) => {
      actions$ = hot('-a', {
        a: action,
      });

      expect(esEffects.initializeFilters$).toBeObservable(
        hot('-a', {
          a: actions.initializeFilters({
            editComponent: undefined,
          }),
        })
      );
    });
});
