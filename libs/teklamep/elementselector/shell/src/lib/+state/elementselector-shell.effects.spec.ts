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
  Discipline,
  ductRectangularCategories,
  RoundShape,
} from '@hcworkspace/teklamep/elementselector/util';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { using } from 'jasmine-test-cases';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { FiltersService } from '../filters/filters.service';
import { ErrorState } from '@hcworkspace/teklamep/shared/state';
import {
  EditComponentState,
  FiltersState,
  SelectablePropertiesState,
  TreeViewState,
} from './elementselector-shell.reducer';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import { Store } from '@ngrx/store';
import { OpenMode, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { ContentService, Property } from '@hcworkspace/teklamep/shared/content-service';
describe('ElementSelectorEffects', () => {
  let store: MockStore<{
    error: ErrorState;
    treeView: TreeViewState;
    selectableProperties: SelectablePropertiesState;
    filters: FiltersState;
    editComponent: EditComponentState;
  }>;

  let esEffects: ElementSelectorEffects;
  let actions$: Observable<any>;

  const initialState = {
    error: {
      error: undefined,
      warning: undefined,
    },
    treeView: {
      manufacturers: [],
      noContent: false,
      showTreeViewLoading: false,
    },
    selectableProperties: {
      selectablePropertiesContent: {},
      selectablePropertiesHeader: [],
      components: [],
      showSelectablePropertiesLoading: false,
      noContent: false,
    },
    filters: {
      discipline: 'test_discipline',
      availableDisciplines: [
        {
          id: 'test_discipline',
          name: 'test_discipline',
        },
      ],
      shape: {
        id: 'test_shape',
        name: 'test_shape',
      },
      availableShapes: [
        {
          id: 'test_shape',
          name: 'test_shape',
        },
      ],
      fitting: 'test_fitting',
      selectedProductLine: 'test_selectedProductLine',
      fittingsMap: new Map<string, Property[]>([['test-fitting', []]]),
      areFiltersDisabled: false,
    },
    editComponent: {
      editComponent: undefined,
      commonProperties: {},
      isComponentLoading: false,
      initialPreselection: false,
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
  const testShapes = [{ id: 'testShape', name: 'testShape' }];
  const testDisciplines = [
    { id: 'testDiscipline', name: 'testDiscipline' },
    { id: 'testDiscipline2', name: 'testDiscipline2' },
  ];
  const error = 'Error';
  const warning = 'Warning';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, EffectsModule.forRoot([]), TranslocoTestingModule],
      providers: [
        ElementSelectorEffects,
        UtilsService,
        FiltersService,
        ContentService,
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
    store = TestBed.inject<
      Store<{
        error: ErrorState;
        treeView: TreeViewState;
        selectableProperties: SelectablePropertiesState;
        filters: FiltersState;
        editComponent: EditComponentState;
      }>
    >(Store) as MockStore<{
      error: ErrorState;
      treeView: TreeViewState;
      selectableProperties: SelectablePropertiesState;
      filters: FiltersState;
      editComponent: EditComponentState;
    }>;
    esEffects = TestBed.inject(ElementSelectorEffects);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('loadDisciplines$', () => {
    spyOnProperty(UserConfig, 'IsDisciplineGiven').and.returnValue(false);

    actions$ = hot('-a', {
      a: actions.initializeFilters({
        commonProperties: null,
        editComponent: null,
      }),
    });

    spyOn((esEffects as any).filtersService, 'getAvailableDisciplines').and.returnValue(of(testDisciplines));

    expect(esEffects.loadDisciplines$).toBeObservable(
      hot('-a', {
        a: actions.loadDisciplinesSuccess({
          commonProperties: null,
          editComponent: null,
          disciplines: testDisciplines,
        }),
      })
    );
  });

  it('loadDisciplines$ - givenDiscipline', () => {
    const mockDiscipline = 'testDiscipline';
    spyOn((esEffects as any).filtersService, 'getAvailableDisciplines').and.returnValue(of(testDisciplines));
    spyOnProperty(UserConfig, 'IsDisciplineGiven').and.returnValue(true);
    spyOnProperty(UserConfig, 'Discipline').and.returnValue(mockDiscipline);

    actions$ = hot('-a', {
      a: actions.initializeFilters({
        commonProperties: null,
        editComponent: null,
      }),
    });

    expect(esEffects.loadDisciplines$).toBeObservable(
      hot('-a', {
        a: actions.loadDisciplinesSuccess({
          commonProperties: null,
          editComponent: null,
          disciplines: [testDisciplines[0]],
        }),
      })
    );
  });

  it('loadDisciplines$ - throw error', () => {
    actions$ = hot('-a-|', {
      a: actions.initializeFilters({
        commonProperties: null,
        editComponent: null,
      }),
    });

    spyOn((esEffects as any).filtersService, 'getAvailableDisciplines').and.returnValue(cold('#', {}, error));

    expect(esEffects.loadDisciplines$).toBeObservable(
      hot('-a-|', {
        a: fromSharedState.displayError({ newError: error }),
      })
    );
  });

  using
    .cases(
      [null, undefined, undefined],
      [{ attributes: { shape: 'Rectangular' },}, { id: 'Rectangular', name: 'Rectangular' }, undefined],
      [undefined, { id: 'Rectangular', name: 'Rectangular' }, { shape: 'Rectangular' }],
      [undefined, undefined, { shape: undefined }]
    )
    .it('loadShapes$', (editComponent, expectedShape, commonProperties) => {
      spyOn((esEffects as any).filtersService, 'getAvailableShapes').and.returnValue(of(testShapes));

      store.setState({
        ...initialState,
        editComponent: {
          ...initialState.editComponent,
          editComponent,
          commonProperties
        },
      });

      actions$ = hot('-a', {
        a: actions.loadDisciplinesSuccess({
          commonProperties: commonProperties,
          editComponent: editComponent,
          disciplines: [],
        }),
      });

      expect(esEffects.loadShapes$).toBeObservable(
        hot('-a', {
          a: actions.loadShapesSuccess({
            commonProperties: commonProperties,
            editComponent: editComponent,
            shapes: testShapes,
            shape: expectedShape,
          }),
        })
      );
    });

  it('loadShapes$- given shape', () => {
    spyOnProperty(UserConfig, 'IsShapeGiven').and.returnValue(true);
    spyOnProperty(UserConfig, 'Shape').and.returnValue(testShapes[0].id);
    spyOn((esEffects as any).filtersService, 'getAvailableShapes').and.returnValue(of(testShapes));

    actions$ = hot('-a', {
      a: actions.loadDisciplinesSuccess({
        commonProperties: null,
        editComponent: null,
        disciplines: testDisciplines,
      }),
    });

    expect(esEffects.loadShapes$).toBeObservable(
      hot('-a', {
        a: actions.loadShapesSuccess({
          commonProperties: null,
          editComponent: null,
          shapes: testShapes,
          shape:undefined
        }),
      })
    );
  });

  it('loadShapes$ - throw error', () => {
    actions$ = hot('-a-|', {
      a: actions.loadDisciplinesSuccess({
        commonProperties: null,
        editComponent: null,
        disciplines: [],
      }),
    });

    const service = TestBed.inject(FiltersService);
    spyOn(service, 'getAvailableShapes').and.returnValue(cold('#', {}, error));

    expect(esEffects.loadShapes$).toBeObservable(
      hot('-a-|', {
        a: fromSharedState.displayError({ newError: error }),
      })
    );
  });

  using
    .cases(
      [
        actions.loadFittingsSuccess({
          fittingsMap: new Map<string, Property[]>([
            ['bend', []],
            ['doubleTee', []],
          ]),
          newFitting: 'bend',
        }),
        [],
        "piping",
        {name:RoundShape, id:RoundShape}, 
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
        "sheet metal",
        {name:RoundShape, id:RoundShape}, 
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
        ],  "sheet metal",
        {name:RoundShape, id:RoundShape}, 
        
        actions.loadManufacturersSuccess(loadManufacturersEmptyResult),
        true,
        'test',
      ]
    )
    .it(
      'loadManufacturers$',
      (action, getManufacturersAndProductLinesResult, discipline, shape, expectedAction, isComponentLoading, trimbleId) => {
        store.setState({
          ...initialState,
          editComponent: {
            ...initialState.editComponent,
            isComponentLoading,
          },
          filters:{
            ...initialState.filters,
            discipline, 
            shape
          }
        });
        spyOnProperty(UserConfig, 'TrimbleIdForEdit', 'get').and.returnValue(trimbleId);
        spyOnProperty(UserConfig, 'OpenMode', 'get').and.returnValue(OpenMode.ForFlowpaths);
        actions$ = hot('-a', {
          a: action,
        });
        const service = TestBed.inject(ContentService);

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
    actions$ = hot('-a-|', {
      a: actions.changeFitting({ newFitting: 'test' }),
    });

    const service = TestBed.inject(ContentService);

    spyOn(service, 'getManufacturersAndProductLines').and.returnValue(cold('#', {}, error));

    expect(esEffects.loadManufacturers$).toBeObservable(
      hot('-a-|', {
        a: fromSharedState.displayError({ newError: error }),
      })
    );
  });

  using
    .cases(
      [
        actions.loadFittingsSuccess({
          fittingsMap: new Map<string, Property[]>([
            ['bend', []],
            ['doubleTee', []],
          ]),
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
    actions$ = hot('-a-|', {
      a: actions.changeProductLine({ newSelectedProductLine: 'Generic' }),
    });

    const service = TestBed.inject(UtilsService);
    spyOn(service, 'getSelectableProperties').and.returnValue(cold('#', {}, error));

    expect(esEffects.loadSelectablePropertiesContent$).toBeObservable(
      hot('-a-|', { a: fromSharedState.displayError({ newError: error }) })
    );
  });

  using
    .cases(
      [null, null, 'Tee', undefined],
      [{ product: { class: 'Elbow', type: '-' }, attributes:{shape:"Rectangular"} }, null, 'elbow', "Rectangular"],
      [null, { productType: 'SADDLEROUNDROUND' }, 'saddle', undefined]
    )
    .it('loadFittings$', (editComponent, commonProperties, expectedNewFitting, shape) => {
      actions$ = hot('-a', {
        a: actions.loadShapesSuccess({ editComponent, commonProperties, shapes: [], shape:shape }),
      });

      const service = TestBed.inject(FiltersService);
      spyOn(service, 'loadCategories').and.returnValue(
        of({
          categoriesMap: new Map<string, Property[]>([
            ['Elbow', []],
            ['Double Tee', []],
          ]),
          defaultFitting: 'Tee',
        })
      );

      expect(esEffects.loadCategories$).toBeObservable(
        hot('-a', {
          a: actions.loadFittingsSuccess({
            fittingsMap: new Map<string, Property[]>([
              ['Elbow', []],
              ['Double Tee', []],
            ]),
            newFitting: expectedNewFitting,
          }),
        })
      );
    });

  it('loadFittings - throw error', () => {
    actions$ = hot('-a-|', {
      a: actions.loadShapesSuccess({ editComponent: null, commonProperties: undefined, shapes: [], shape: undefined }),
    });

    const service = TestBed.inject(FiltersService);
    spyOn(service, 'loadCategories').and.returnValue(cold('#', {}, error));

    expect(esEffects.loadCategories$).toBeObservable(
      hot('-a-|', { a: fromSharedState.displayError({ newError: error }) })
    );
  });

  using
    .cases(
      [
        Discipline.Ventilation,
        'flowpathrect',
        new Map<string, Property[]>([['flowpathrect', ductRectangularCategories.get('flowpathrect')]]),
        ductRectangularCategories.get('flowpathrect'),
      ],
      [
        Discipline.Piping,
        'flowpath',
        new Map<string, Property[]>([['flowpath', pipeCategories.get('flowpath')]]),
        pipeCategories.get('flowpath'),
      ],
      [
        Discipline.Piping,
        'coupling',
        new Map<string, Property[]>([['coupling', pipeFittingsCategories.get('coupling')]]),
        pipeFittingsCategories.get('coupling'),
      ],
      [
        Discipline.Piping,
        'notavalidcategory',
        new Map<string, Property[]>([['notavalidcategory', pipeFittingsCategories[0]]]),
        pipeFittingsCategories[0],
      ]
    )
    .it('loadSelectablePropertiesHeader$', (discipline, newFitting, fittingsMap, expectedCategory) => {
      store.setState({
        ...initialState,
        filters: {
          ...initialState.filters,
          fittingsMap,
          discipline,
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
    actions$ = hot('-a-|', {
      a: actions.loadToBeEditedComponent({ id: 'test' }),
    });

    const service = TestBed.inject(ContentService);

    spyOn(service, 'getProductById').and.returnValue(cold('#', {}, error));

    expect(esEffects.loadEditComponent$).toBeObservable(
      hot('-a-|', {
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

      const service = TestBed.inject(ContentService);
      const utilService = TestBed.inject(UtilsService);
      spyOn(service, 'getProductById').and.returnValue(of(product));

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

    const service = TestBed.inject(ContentService);
    const utilService = TestBed.inject(UtilsService);
    spyOn(service, 'getProductById').and.returnValue(of(product));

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
        fromSharedState.displayError({
          newError: error,
        }),
      ],
      [
        actions.loadToBeEditedComponentFail({
          errorObject: { name: warning, type: errorUtil.warningType },
          errorType: errorUtil.warningType,
        }),
        fromSharedState.displayWarning({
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
      ],
      [
        actions.loadCommonProperties({
          commonProperties: {},
        }),
      ]
    )
    .it('initializeEditComponent$', (action) => {
      actions$ = hot('-a', {
        a: action,
      });

      expect(esEffects.initializeEditComponent$).toBeObservable(
        hot('-a', {
          a: actions.initializeFilters({
            editComponent: undefined,
            commonProperties: {},
          }),
        })
      );
    });

  [
    { listOfElemets: testDisciplines, valueToSearch: 'Piping', result: testDisciplines },
    { listOfElemets: testDisciplines, valueToSearch: testDisciplines[0].id, result: [testDisciplines[0]] },
  ].forEach((args) => {
    it('getCorrectElements$', () => {
      const result = (esEffects as any).getCorrectElements(args.listOfElemets, args.valueToSearch);

      expect(result).toEqual(args.result);
    });
  });
});
