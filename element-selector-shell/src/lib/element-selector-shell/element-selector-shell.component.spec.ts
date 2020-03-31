/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { using } from 'jasmine-test-cases';

import { ElementSelectorShellComponent } from './element-selector-shell.component';
import { FiltersComponent } from '../filters/filters.component';
import { PropertiesTableComponent } from '../properties-table/properties-table.component';
import { TreeViewComponent } from '../tree-view/tree-view.component';
import {
  UtilsService,
  SelectableProperties,
  MeasureUnit
} from '@contentselectorworkspacenew/es/util';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import { SharedButtonsModule } from '@contentselectorworkspacenew/shared/buttons';
import { SharedLoadingScreenModule } from '@contentselectorworkspacenew/shared/loading-screen';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';
import { SharedDevextremeTestDoublesModule } from '@contentselectorworkspacenew/shared/devextreme-test-doubles';
import {
  Property,
  DataAccessMsdsService
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import {
  ErrorState,
  TreeViewState,
  SelectablePropertiesState,
  FiltersState,
  TrimbleIdState,
  EditComponentState
} from '../+state/es-shell.reducer';
import * as actions from '../+state/es-shell.actions';
import { HttpErrorResponse } from '@angular/common/http';

describe('ElementSelectorShellComponent', () => {
  let store: MockStore<{
    Error: ErrorState;
    TreeView: TreeViewState;
    SelectableProperties: SelectablePropertiesState;
    Filters: FiltersState;
    TrimbleId: TrimbleIdState;
    EditComponent: EditComponentState;
  }>;

  let component: ElementSelectorShellComponent;
  let fixture: ComponentFixture<ElementSelectorShellComponent>;
  let errorService: ErrorHandlerService;

  const newValue = 'test_value';
  const noDataWarning = false;

  const testManufacturers = [
    {
      id: 'test_id',
      name: 'test_name',
      productLineList: [],
      categories: undefined,
      disabled: false
    }
  ];

  const testSelectablePropContent: SelectableProperties = {
    type: [
      {
        displayValue: 'displayValue_Type',
        value: 'value_Type',
        measureUnit: MeasureUnit.none,
        sortingValue: 'sortingValue_Type',
        disabled: false,
        softSelected: false
      }
    ],
    d1: [
      {
        displayValue: 'displayValue_D1',
        value: 'value_D1',
        measureUnit: MeasureUnit.DN,
        sortingValue: 'sortingValue_D1',
        disabled: false,
        softSelected: false
      }
    ]
  };

  const testSelectablePropHeader: Property[] = [
    {
      propertyName: 'propertyName_1',
      sortingPropertyName: 'sortingPropertyName_1',
      translationKey: 'translationKey_1'
    },
    {
      propertyName: 'propertyName_2',
      sortingPropertyName: 'sortingPropertyName_2',
      translationKey: 'translationKey_2'
    }
  ];

  const mockedState = {
    Error: {
      error: newValue,
      warning: { name: newValue, type: newValue }
    },
    TreeView: {
      manufacturers: testManufacturers,
      noContent: noDataWarning,
      showTreeViewLoading: false
    },
    SelectableProperties: {
      selectablePropertiesContent: testSelectablePropContent,
      selectablePropertiesHeader: testSelectablePropHeader,
      components: [],
      showSelectablePropertiesLoading: false,
      noContent: false
    },
    Filters: {
      discipline: 'test_discipline',
      fitting: 'test_fitting',
      selectedProductLine: 'test_selectedProductLine',
      fittingsList: ['test-fitting']
    },
    TrimbleId: {
      trimbleId: 'test_trimbleId'
    },
    EditComponent: {
      editComponent: undefined
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [
        ElementSelectorShellComponent,
        FiltersComponent,
        PropertiesTableComponent,
        TreeViewComponent
      ],
      imports: [
        TranslocoTestingModule,
        SharedButtonsModule,
        SharedDevextremeTestDoublesModule,
        SharedLoadingScreenModule
      ],

      providers: [
        ErrorHandlerService,
        DataAccessMsdsService,
        provideMockStore({ initialState: mockedState }),
        UtilsService,
        {
          provide: 'msdsApiUrl',
          useValue: ''
        },
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false }
          }
        }
      ]
    }).compileComponents();
    store = TestBed.get<
      Store<{
        Error: ErrorState;
        TreeView: TreeViewState;
        SelectableProperties: SelectablePropertiesState;
        Filters: FiltersState;
        TrimbleId: TrimbleIdState;
        EditComponent: EditComponentState;
      }>
    >(Store);
    fixture = TestBed.createComponent(ElementSelectorShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    errorService = TestBed.get(ErrorHandlerService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('check primary text button with value', () => {
    spyOnProperty(UserConfig, 'TrimbleIdForEdit').and.returnValue('test');

    (component as any).setPrimaryButtonText();

    expect(component.primaryButtonTextName).toEqual('edit');
  });

  it('check primary text button without value', () => {
    spyOnProperty(UserConfig, 'TrimbleIdForEdit').and.returnValue(null);

    (component as any).setPrimaryButtonText();

    expect(component.primaryButtonTextName).not.toEqual('edit');
  });

  using
    .cases([null, true, 'draw'], [null, false, 'place'])
    .it(
      'Set Primary Button Text',
      (trimbleID: string, isPipeCategory: boolean, expectedResult: string) => {
        spyOnProperty(UserConfig, 'TrimbleIdForEdit').and.returnValue(
          trimbleID
        );
        component.isPipeSelector = isPipeCategory;

        (component as any).setPrimaryButtonText();

        expect(component.primaryButtonTextName).toEqual(expectedResult);
      }
    );

  it('onInit', () => {
    spyOn(UserConfig, 'setBoundObject').and.callFake(() => '');
    spyOn(component as any, 'setPrimaryButtonText').and.callFake(() => {});
    spyOn(component as any, 'setTrimbleId').and.callFake(() => {});
    spyOn(component as any, 'setError').and.callFake(() => {});
    spyOn(component as any, 'setNumberOfPropertyColumns').and.callFake(
      () => {}
    );
    spyOn(component as any, 'loadEditComponent').and.callFake(() => {});
    spyOnProperty(UserConfig, 'Category').and.returnValue(
      UserConfig.PipesCategory
    );

    component.ngOnInit();

    expect(component.isPipeSelector).toBe(true);
    expect(UserConfig.setBoundObject).toHaveBeenCalledTimes(1);
    expect((component as any).setPrimaryButtonText).toHaveBeenCalledTimes(1);
    expect((component as any).setNumberOfPropertyColumns).toHaveBeenCalledTimes(
      1
    );
    expect((component as any).setTrimbleId).toHaveBeenCalledTimes(1);
    expect((component as any).setError).toHaveBeenCalledTimes(1);
    expect((component as any).loadEditComponent).toHaveBeenCalledTimes(1);
  });

  using
    .cases(
      [
        '46365c0c-9c48-49c4-a3d2-6db6165399a9',
        actions.loadToBeEditedComponent({
          id: '46365c0c-9c48-49c4-a3d2-6db6165399a9'
        })
      ],
      [undefined, actions.initializeFilters({ editComponent: null })],
      [null, actions.initializeFilters({ editComponent: null })]
    )
    .it('loadEditComponent', (trimbleId, parameterToHaveBeenCalledWith) => {
      spyOnProperty(UserConfig, 'TrimbleIdForEdit').and.returnValue(trimbleId);

      spyOn((component as any).storeEditComponent, 'dispatch').and.callFake(
        () => {}
      );
      (component as any).loadEditComponent();
      expect(
        (component as any).storeEditComponent.dispatch
      ).toHaveBeenCalledWith(parameterToHaveBeenCalledWith);
    });

  using
    .cases([null, false], ['46365c0c-9c48-49c4-a3d2-6db6165399a9', true])
    .it('setTrimbleId', (returnedTrimbleId, buttonEnabledState) => {
      store.setState({
        ...mockedState,
        TrimbleId: { trimbleId: returnedTrimbleId }
      });
      component.currentError = undefined;

      (component as any).setTrimbleId();

      expect(component.foundTrimbleId).toEqual(returnedTrimbleId);
      expect(component.enablePrimaryButton).toEqual(buttonEnabledState);
      expect(component.parsedValue).toEqual(
        JSON.stringify({ trimble_id: returnedTrimbleId })
      );
    });

  using
    .cases(
      [
        {
          selectablePropertiesContent: {},
          selectablePropertiesHeader: undefined,
          components: [],
          showSelectablePropertiesLoading: false,
          noContent: false
        },
        0
      ],
      [
        {
          selectablePropertiesContent: {},
          selectablePropertiesHeader: [{ propertyName: 'Type' }],
          components: [],
          showSelectablePropertiesLoading: false,
          noContent: false
        },
        2
      ]
    )
    .it(
      'setNumberOfPropertyColumns',
      (selectablePropertiesState, expectedNumberofColumns) => {
        store.setState({
          ...mockedState,
          SelectableProperties: selectablePropertiesState
        });

        (component as any).setNumberOfPropertyColumns();

        expect(component.numberOfColumns).toEqual(expectedNumberofColumns);
      }
    );

  using
    .cases(
      [null, undefined, 0],
      [undefined, undefined, 0],
      ['error', undefined, 0],
      [{ errorMessage: 'error' }, undefined, 0],
      [
        new HttpErrorResponse({ error: 'unauthorized', status: 401 }),
        JSON.stringify(
          new HttpErrorResponse({ error: 'unauthorized', status: 401 })
        ),
        1
      ],
      [
        new HttpErrorResponse({ error: 'forbidden', status: 403 }),
        JSON.stringify(
          new HttpErrorResponse({ error: 'forbidden', status: 403 })
        ),
        1
      ],
      [new HttpErrorResponse({ error: 'not found', status: 404 }), undefined, 0]
    )
    .it(
      'setError',
      (mockedError, expectedCurrentError, setErrorCodeCalledTimes) => {
        store.setState({
          ...mockedState,
          Error: { error: mockedError, warning: undefined }
        });
        component.boundObjectName = 'bndObjName';
        window[component.boundObjectName] = {
          setErrorCode(param: string) {
            return param;
          }
        };
        spyOn(window[component.boundObjectName], 'setErrorCode').and.callFake(
          () => {}
        );
        spyOn((component as any).handlerService, 'handleError').and.callFake(
          () => {}
        );
        component.currentError = undefined;

        (component as any).setError();

        expect(component.currentError).toEqual(expectedCurrentError);
        expect(
          window[component.boundObjectName].setErrorCode
        ).toHaveBeenCalledTimes(setErrorCodeCalledTimes);
        expect(
          (component as any).handlerService.handleError
        ).toHaveBeenCalledTimes(1);
      }
    );
});
