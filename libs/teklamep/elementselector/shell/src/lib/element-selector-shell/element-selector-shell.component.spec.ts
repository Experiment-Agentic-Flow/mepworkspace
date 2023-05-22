/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import '@angular/localize/init';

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
  MeasureUnit,
  SelectedItem,
} from '@hcworkspace/teklamep/elementselector/util';
import { OpenMode, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { TeklamepSharedButtonsModule } from '@hcworkspace/teklamep/shared/buttons';
import { TeklamepSharedLoadingScreenModule } from '@hcworkspace/teklamep/shared/loading-screen';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { Property } from '@hcworkspace/teklamep/shared/content-service';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import {
  TreeViewState,
  SelectablePropertiesState,
  FiltersState,
  EditComponentState,
  SelectedItemState,
} from '../+state/elementselector-shell.reducer';
import * as actions from '../+state/elementselector-shell.actions';
import { HttpErrorResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { AptrinsicService, IdentifyService } from '@hcworkspace/teklamep/shared/gainsight';
import { By } from '@angular/platform-browser';
import { ErrorState } from '@hcworkspace/teklamep/shared/state';
import { TeklamepSharedDataSharingModule } from '@hcworkspace/teklamep/shared/data-sharing';
import { AptrinsicConstants } from '../gainsight/aptrinsic-constants';
import { BehaviorSubject } from 'rxjs';

describe('ElementSelectorShellComponent', () => {
  let store: MockStore<{
    Error: ErrorState;
    treeView: TreeViewState;
    selectableProperties: SelectablePropertiesState;
    filters: FiltersState;
    editComponent: EditComponentState;
    selectedItem: SelectedItemState;
  }>;

  let component: ElementSelectorShellComponent;
  let fixture: ComponentFixture<ElementSelectorShellComponent>;
  let errorService: ErrorHandlerService;

  const noDataWarning = false;

  const testManufacturers = [
    {
      id: 'test_id',
      name: 'test_name',
      productLineList: [],
      categories: undefined,
      disabled: false,
    },
  ];

  const testSelectablePropContent: SelectableProperties = {
    type: [
      {
        displayValue: 'displayValue_Type',
        value: 'value_Type',
        measureUnit: MeasureUnit.none,
        sortingValue: 'sortingValue_Type',
        disabled: false,
        softSelected: false,
      },
    ],
    d1: [
      {
        displayValue: 'displayValue_D1',
        value: 'value_D1',
        measureUnit: MeasureUnit.DN,
        sortingValue: 'sortingValue_D1',
        disabled: false,
        softSelected: false,
      },
    ],
  };

  const testSelectablePropHeader: Property[] = [
    {
      propertyName: 'propertyName_1',
      sortingPropertyName: 'sortingPropertyName_1',
      translationKey: 'translationKey_1',
    },
    {
      propertyName: 'propertyName_2',
      sortingPropertyName: 'sortingPropertyName_2',
      translationKey: 'translationKey_2',
    },
  ];

  const mockedState = {
    Error: {
      error: null,
      warning: null,
    },
    treeView: {
      manufacturers: testManufacturers,
      noContent: noDataWarning,
      showTreeViewLoading: false,
    },
    selectableProperties: {
      selectablePropertiesContent: testSelectablePropContent,
      selectablePropertiesHeader: testSelectablePropHeader,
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
    selectedItem: {
      manufacturerName: 'test_manufacturerName',
      productLineName: 'test_productLineName',
      properties: [],
      trimbleId: 'test_trimbleId',
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ElementSelectorShellComponent, FiltersComponent, TreeViewComponent],
      imports: [
        TranslocoTestingModule,
        TeklamepSharedButtonsModule,
        DevextremeTestDoublesModule,
        TeklamepSharedLoadingScreenModule,
        HttpClientTestingModule,
        TeklamepSharedDataSharingModule,
      ],

      providers: [
        ErrorHandlerService,
        provideMockStore({ initialState: mockedState }),
        UtilsService,
        {
          provide: 'topazV3ApiUrl',
          useValue: '',
        },
        {
          provide: 'predefinedServiceUrl',
          useValue: '',
        },
        {
          provide: AptrinsicService,
          useValue: {
            aptrinsicTrack: (param1, param2) => {},
          },
        },
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false },
          },
        },
        {
          provide: AptrinsicService,
          useValue: {
            aptrinsicTrack: (param1, param2) => {},
            shouldTrackData: (param) => {},
          },
        },
        {
          provide: 'gainsightKey',
          useValue: 'gainsightTestKey',
        },
        IdentifyService,
      ],
    }).compileComponents();
    store = TestBed.inject<
      Store<{
        Error: ErrorState;
        treeView: TreeViewState;
        selectableProperties: SelectablePropertiesState;
        filters: FiltersState;
        editComponent: EditComponentState;
        selectedItem: SelectedItemState;
      }>
    >(Store) as MockStore<{
      Error: ErrorState;
      treeView: TreeViewState;
      selectableProperties: SelectablePropertiesState;
      filters: FiltersState;
      editComponent: EditComponentState;
      selectedItem: SelectedItemState;
    }>;
    fixture = TestBed.createComponent(ElementSelectorShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    errorService = TestBed.inject(ErrorHandlerService);
    TestBed.inject(IdentifyService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('Test if place button is enabled after selection', () => {
    store.setState({
      ...mockedState,
    });
    spyOnProperty(UserConfig, 'OpenMode').and.returnValue(OpenMode.ForFittings);
    component.ngOnInit();

    fixture.detectChanges();

    const getButton = (buttonText: string) =>
      fixture.debugElement
        .queryAll(By.css('.dx-button'))
        .find((element) => element.nativeElement.innerText === buttonText);

    const okButton = getButton('en.place');

    expect(okButton.nativeElement.getAttribute('ng-reflect-disabled')).toEqual('false');
  });

  it('check primary text button with value', () => {
    spyOnProperty(UserConfig, 'IsEditMode').and.returnValue(true);

    (component as any).setPrimaryButtonText();

    expect(component.primaryButtonTextName).toEqual('edit');
  });

  it('check primary text button without value', () => {
    spyOnProperty(UserConfig, 'IsEditMode').and.returnValue(false);

    (component as any).setPrimaryButtonText();

    expect(component.primaryButtonTextName).not.toEqual('edit');
  });

  using
    .cases([null, true, 'draw'], [null, false, 'place'])
    .it('Set Primary Button Text', (trimbleID: string, isPipeCategory: boolean, expectedResult: string) => {
      spyOnProperty(UserConfig, 'TrimbleIdForEdit').and.returnValue(trimbleID);
      component.isFlowpathSelector = isPipeCategory;

      (component as any).setPrimaryButtonText();

      expect(component.primaryButtonTextName).toEqual(expectedResult);
    });

  it('onInit', () => {
    spyOn(UserConfig, 'setBoundObject').and.callFake(() => '');
    spyOn(component as any, 'setPrimaryButtonText');
    spyOn(component as any, 'setTrimbleId');
    spyOn(component as any, 'setError');
    spyOn(component as any, 'setNumberOfPropertyColumns');
    spyOn(component as any, 'initialize');
    spyOn(component as any, 'setSelectedItem');
    spyOn(component as any, 'setupDataSharing');
    spyOnProperty(UserConfig, 'OpenMode').and.returnValue(OpenMode.ForFlowpaths);
    spyOnProperty(UserConfig, 'ClearCache').and.returnValue(false);
    spyOn((component as any).cacheService, 'clearCache');
    component.boundObjectName = 'bndObjName';
    window[component.boundObjectName] = {
      setErrorCode(param: string) {
        return param;
      },
    };

    component.ngOnInit();

    expect(component.isFlowpathSelector).toBe(true);
    expect(UserConfig.setBoundObject).toHaveBeenCalledTimes(1);
    expect((component as any).setPrimaryButtonText).toHaveBeenCalledTimes(1);
    expect((component as any).setNumberOfPropertyColumns).toHaveBeenCalledTimes(1);
    expect((component as any).setTrimbleId).toHaveBeenCalledTimes(1);
    expect((component as any).setError).toHaveBeenCalledTimes(1);
    expect((component as any).initialize).toHaveBeenCalledTimes(1);
    expect((component as any).setSelectedItem).toHaveBeenCalledTimes(1);
    expect((component as any).setupDataSharing).toHaveBeenCalledTimes(1);
    expect((component as any).cacheService.clearCache).toHaveBeenCalledTimes(0);
  });

  it('onInit with clear cache', () => {
    spyOn(UserConfig, 'setBoundObject').and.callFake(() => '');
    spyOn(component as any, 'setPrimaryButtonText');
    spyOn(component as any, 'setTrimbleId');
    spyOn(component as any, 'setError');
    spyOn(component as any, 'setNumberOfPropertyColumns');
    spyOn(component as any, 'initialize');
    spyOn(component as any, 'setSelectedItem');
    spyOn(component as any, 'setupDataSharing');
    spyOnProperty(UserConfig, 'OpenMode').and.returnValue(OpenMode.ForFlowpaths);
    spyOnProperty(UserConfig, 'ClearCache').and.returnValue(true);
    spyOn((component as any).cacheService, 'clearCache');
    component.boundObjectName = 'bndObjName';
    window[component.boundObjectName] = {
      setErrorCode(param: string) {
        return param;
      },
    };

    component.ngOnInit();

    expect(component.isFlowpathSelector).toBe(true);
    expect(UserConfig.setBoundObject).toHaveBeenCalledTimes(1);
    expect((component as any).setPrimaryButtonText).toHaveBeenCalledTimes(1);
    expect((component as any).setNumberOfPropertyColumns).toHaveBeenCalledTimes(1);
    expect((component as any).setTrimbleId).toHaveBeenCalledTimes(1);
    expect((component as any).setError).toHaveBeenCalledTimes(1);
    expect((component as any).initialize).toHaveBeenCalledTimes(1);
    expect((component as any).setSelectedItem).toHaveBeenCalledTimes(1);
    expect((component as any).setupDataSharing).toHaveBeenCalledTimes(1);
    expect((component as any).cacheService.clearCache).toHaveBeenCalledTimes(1);
  });

  using
    .cases([false, OpenMode.ForFlowpaths, 0, true])
    .it(
      'initializeWhenLayoutChange',
      (clearCache: boolean, openMode: OpenMode, expectedClearCache: number, expectedIsFlowpathSelector: boolean) => {
        spyOn((component as any).storeFilters, 'dispatch');
        spyOnProperty(UserConfig, 'OpenMode').and.returnValue(openMode);
        spyOnProperty(UserConfig, 'ClearCache').and.returnValue(clearCache);
        spyOn(component as any, 'initialize');
        spyOn(component as any, 'setPrimaryButtonText');
        spyOn((component as any).cacheService, 'clearCache');

        component.initializeWhenLayoutChange();

        expect((component as any).storeFilters.dispatch).toHaveBeenCalledTimes(1);
        expect((component as any).initialize).toHaveBeenCalledTimes(1);
        expect((component as any).setPrimaryButtonText).toHaveBeenCalledTimes(1);
        expect((component as any).isFlowpathSelector).toEqual(expectedIsFlowpathSelector);
        expect((component as any).cacheService.clearCache).toHaveBeenCalledTimes(expectedClearCache);
      }
    );

  using
    .cases(
      [
        '46365c0c-9c48-49c4-a3d2-6db6165399a9',
        actions.loadToBeEditedComponent({
          id: '46365c0c-9c48-49c4-a3d2-6db6165399a9',
        }),
      ],
      [undefined, actions.initializeFilters({ editComponent: null, commonProperties: null })],
      [null, actions.initializeFilters({ editComponent: null, commonProperties: null })]
    )
    .it('loadEditComponent', (trimbleId, parameterToHaveBeenCalledWith) => {
      spyOnProperty(UserConfig, 'TrimbleIdForEdit').and.returnValue(trimbleId);

      spyOn((component as any).storeEditComponent, 'dispatch');
      (component as any).initialize();
      expect((component as any).storeEditComponent.dispatch).toHaveBeenCalledWith(parameterToHaveBeenCalledWith);
    });

  using
    .cases(
      [
        { manufacturerName: 'test' },
        actions.loadCommonProperties({
          commonProperties: { manufacturerName: 'test' },
        }),
      ],
      [undefined, actions.initializeFilters({ editComponent: null, commonProperties: null })],
      [null, actions.initializeFilters({ editComponent: null, commonProperties: null })]
    )
    .it('loadCommonProperties', (commonProperties, parameterToHaveBeenCalledWith) => {
      spyOnProperty(UserConfig, 'CommonProperties').and.returnValue(commonProperties);

      spyOn((component as any).storeEditComponent, 'dispatch');
      (component as any).initialize();
      expect((component as any).storeEditComponent.dispatch).toHaveBeenCalledWith(parameterToHaveBeenCalledWith);
    });

  it('setTrimbleId null', () => {
    const selectedPLs = '';
    const returnedTrimbleId = null;
    const getUnspecifiedConnectionTypesReturnValue = {};
    const getUnspecifiedCategoryDataReturnValue = [];
    const expectedTypeReturnValue = { type: 'someType' };
    const buttonEnableState = false;
    const isElementGenericValue = true;

    store.setState({
      ...mockedState,
      selectedItem: {
        ...mockedState.selectedItem,
        productLineName: selectedPLs,
        trimbleId: returnedTrimbleId,
      },
    });
    spyOn((component as any).utilsService, 'getUnspecifiedPlsConnectionTypes').and.returnValue(
      getUnspecifiedConnectionTypesReturnValue
    );
    spyOn((component as any).utilsService, 'getUnspecifiedPlsCategoryData').and.returnValue(
      getUnspecifiedCategoryDataReturnValue
    );
    spyOn((component as any).utilsService, 'getIsElementGeneric').and.returnValue(isElementGenericValue);
    component.currentError = undefined;
    (component.selectedProperties = [
      {
        property: 'type',
        selectedValue: {
          disabled: false,
          displayValue: '',
          measureUnit: undefined,
          value: 'someType',
          softSelected: false,
        },
      },
      {
        property: 'someProperty',
        selectedValue: {
          disabled: false,
          displayValue: '',
          measureUnit: undefined,
          value: 'value',
          softSelected: false,
        },
      },
    ]),
      (component as any).setTrimbleId();

    expect(component.foundTrimbleId).toEqual(returnedTrimbleId);
    expect(component.enablePrimaryButton).toEqual(buttonEnableState);
    expect((component as any).utilsService.getUnspecifiedPlsConnectionTypes).toHaveBeenCalledTimes(1);
    expect((component as any).utilsService.getUnspecifiedPlsCategoryData).toHaveBeenCalledTimes(1);
    // eslint-disable-next-line
    expect(component.parsedValue).toEqual(
      JSON.stringify({
        trimble_id: returnedTrimbleId,
        additional_properties: {
          ...getUnspecifiedConnectionTypesReturnValue,
          isGenericElement: isElementGenericValue,
          discipline: 'test_discipline',
          ...expectedTypeReturnValue,
          someProperty: 'value',
        },
      })
    );
  });

  it('setTrimbleId', () => {
    const selectedPLs = 'generic unspecified';
    const returnedTrimbleId = '46365c0c-9c48-49c4-a3d2-6db6165399a9';
    const getUnspecifiedConnectionTypesReturnValue = { someOtherProperty: 'someOtherValue' };
    const getUnspecifiedCategoryDataReturnValue = [{ type: 'someType' }];
    const expectedTypeReturnValue = { type: 'someType' };
    const buttonEnableState = true;
    const isElementGenericValue = false;
    const stabiCategoryValue = 'BENDRECT';
    store.setState({
      ...mockedState,
      selectedItem: {
        ...mockedState.selectedItem,
        productLineName: selectedPLs,
        trimbleId: returnedTrimbleId,
      },
    });
    spyOn((component as any).utilsService, 'getUnspecifiedPlsConnectionTypes').and.returnValue(
      getUnspecifiedConnectionTypesReturnValue
    );
    spyOn((component as any).utilsService, 'getStabiCategory').and.returnValue(stabiCategoryValue);
    spyOn((component as any).utilsService, 'getUnspecifiedPlsCategoryData').and.returnValue(
      getUnspecifiedCategoryDataReturnValue
    );
    spyOn((component as any).utilsService, 'getIsElementGeneric').and.returnValue(isElementGenericValue);
    component.currentError = undefined;
    (component.selectedProperties = [
      {
        property: 'type',
        selectedValue: {
          disabled: false,
          displayValue: '',
          measureUnit: undefined,
          value: 'someType',
          softSelected: false,
        },
      },
      {
        property: 'someProperty',
        selectedValue: {
          disabled: false,
          displayValue: '',
          measureUnit: undefined,
          value: 'value',
          softSelected: false,
        },
      },
    ]),
      (component as any).setTrimbleId();

    expect(component.foundTrimbleId).toEqual(returnedTrimbleId);
    expect(component.enablePrimaryButton).toEqual(buttonEnableState);
    expect((component as any).utilsService.getUnspecifiedPlsConnectionTypes).toHaveBeenCalledTimes(1);
    expect((component as any).utilsService.getUnspecifiedPlsCategoryData).toHaveBeenCalledTimes(1);
    // eslint-disable-next-line
    expect(component.parsedValue).toEqual(
      JSON.stringify({
        trimble_id: returnedTrimbleId,
        additional_properties: {
          ...getUnspecifiedConnectionTypesReturnValue,
          ...expectedTypeReturnValue,
          isGenericElement: isElementGenericValue,
          category: stabiCategoryValue,
          discipline: 'test_discipline',
          someProperty: 'value',
        },
      })
    );
  });

  it('setTrimbleId openingValues', () => {
    const selectedPLs = 'generic unspecified';
    const returnedTrimbleId = '46365c0c-9c48-49c4-a3d2-6db6165399a9';
    const getUnspecifiedConnectionTypesReturnValue = { someOtherProperty: 'someOtherValue' };
    const getUnspecifiedOpeningValuesKeysReturnValue = ['typ', 'notFoundProperty'];
    const getUnspecifiedCategoryDataReturnValue = [{ type: 'someType' }];
    const expectedTypeReturnValue = { type: 'someType' };
    const buttonEnableState = true;
    const isElementGenericValue = false;
    store.setState({
      ...mockedState,
      selectedItem: {
        ...mockedState.selectedItem,
        productLineName: selectedPLs,
        trimbleId: returnedTrimbleId,
      },
    });
    spyOn((component as any).utilsService, 'getUnspecifiedOpeningValuesKeys').and.returnValue(
      getUnspecifiedOpeningValuesKeysReturnValue
    );
    spyOn((component as any).utilsService, 'getUnspecifiedPlsConnectionTypes').and.returnValue(
      getUnspecifiedConnectionTypesReturnValue
    );
    spyOn((component as any).utilsService, 'getUnspecifiedPlsCategoryData').and.returnValue(
      getUnspecifiedCategoryDataReturnValue
    );
    spyOn((component as any).utilsService, 'getIsElementGeneric').and.returnValue(isElementGenericValue);
    component.currentError = undefined;
    (component.selectedProperties = [
      {
        property: 'type',
        selectedValue: {
          disabled: false,
          displayValue: '',
          measureUnit: undefined,
          value: 'someType',
          softSelected: false,
          sortingValue: 'someTyp',
        },
      },
      {
        property: 'someProperty',
        selectedValue: {
          disabled: false,
          displayValue: '',
          measureUnit: undefined,
          value: 'value',
          softSelected: false,
        },
      },
    ]),
      (component as any).setTrimbleId();

    expect(component.foundTrimbleId).toEqual(returnedTrimbleId);
    expect(component.enablePrimaryButton).toEqual(buttonEnableState);
    expect((component as any).utilsService.getUnspecifiedPlsConnectionTypes).toHaveBeenCalledTimes(1);
    expect((component as any).utilsService.getUnspecifiedPlsCategoryData).toHaveBeenCalledTimes(1);
    // eslint-disable-next-line
    expect(component.parsedValue).toEqual(
      JSON.stringify({
        trimble_id: returnedTrimbleId,
        additional_properties: {
          ...getUnspecifiedConnectionTypesReturnValue,
          ...expectedTypeReturnValue,
          isGenericElement: isElementGenericValue,
          discipline: 'test_discipline',
          typ: 'someTyp',
          someProperty: 'value',
        },
      })
    );
  });

  using
    .cases(
      [null, null, null],
      ['testManufacturer', null, [{ property: 'property', selectedValue: [] }]],
      ['testManufacturer', 'testProductLine', [{ property: 'property', selectedValue: [] }]]
    )
    .it('setSelectedItem', (returnedManufacturerName, returnedProductLineName, retunedProperties) => {
      store.setState({
        ...mockedState,
        selectedItem: {
          manufacturerName: returnedManufacturerName,
          productLineName: returnedProductLineName,
          properties: retunedProperties,
          trimbleId: mockedState.selectedItem.trimbleId,
        },
      });

      component.setSelectedItem();

      expect(component.selectedManufacturerName).toEqual(returnedManufacturerName);
      expect(component.selectedProductLineName).toEqual(returnedProductLineName);
      expect(component.selectedProperties).toEqual(retunedProperties);
    });

  using
    .cases(
      [
        {
          selectablePropertiesContent: {},
          selectablePropertiesHeader: undefined,
          components: [],
          showSelectablePropertiesLoading: false,
          noContent: false,
        },
        0,
      ],
      [
        {
          selectablePropertiesContent: {},
          selectablePropertiesHeader: [{ propertyName: 'Type' }],
          components: [],
          showSelectablePropertiesLoading: false,
          noContent: false,
        },
        2,
      ]
    )
    .it('setNumberOfPropertyColumns', (selectablePropertiesState, expectedNumberofColumns) => {
      store.setState({
        ...mockedState,
        selectableProperties: selectablePropertiesState,
      });

      (component as any).setNumberOfPropertyColumns();

      expect(component.numberOfColumns).toEqual(expectedNumberofColumns);
    });

  using
    .cases(
      [null, undefined, 0, 0, 0],
      [undefined, undefined, 0, 0, 0],
      ['error', undefined, 0, 0, 1],
      [{ errorMessage: 'error' }, undefined, 0, 0, 1],
      [
        new HttpErrorResponse({ error: 'unauthorized', status: 401 }),
        JSON.stringify(new HttpErrorResponse({ error: 'unauthorized', status: 401 })),
        1,
        1,
        1,
      ],
      [
        new HttpErrorResponse({ error: 'forbidden', status: 403 }),
        JSON.stringify(new HttpErrorResponse({ error: 'forbidden', status: 403 })),
        1,
        1,
        1,
      ],
      [new HttpErrorResponse({ error: 'not found', status: 404 }), undefined, 0, 1, 1]
    )
    .it(
      'setError',
      (mockedError, expectedCurrentError, setErrorCodeCalledTimes, sendErrorInfoCalledTimes, handleErrorCallTimes) => {
        component.boundObjectName = 'bndObjName';
        window[component.boundObjectName] = {
          setErrorCode: (param: string) => param,
        };
        spyOn(window[component.boundObjectName], 'setErrorCode');
        spyOn((component as any).handlerService, 'handleError');
        spyOn(component as any, 'sendErrorHandlingInfo');
        spyOn(component as any, 'disableUiInteraction');

        (component as any).currentError = undefined;

        // when error is changed in state, the subscribe from setError will be triggered
        store.setState({
          ...mockedState,
          Error: { error: mockedError, warning: mockedState.Error.warning },
        });

        expect(component.currentError).toEqual(expectedCurrentError);
        expect(window[component.boundObjectName].setErrorCode).toHaveBeenCalledTimes(setErrorCodeCalledTimes);
        expect((component as any).handlerService.handleError).toHaveBeenCalledTimes(handleErrorCallTimes);
        expect((component as any).sendErrorHandlingInfo).toHaveBeenCalledTimes(sendErrorInfoCalledTimes);
        if (sendErrorInfoCalledTimes === 1) {
          expect((component as any).disableUiInteraction).toHaveBeenCalled();
          expect((component as any).sendErrorHandlingInfo).toHaveBeenCalledWith(
            mockedError.status.toString(),
            mockedError.status === 404 ? AptrinsicConstants.tagWarning : AptrinsicConstants.tagError
          );
        }
      }
    );

  using
    .cases([null, 0], [{ name: 'warningName', type: 'warning' }, 1])
    .it('setError - warning', (mockedWarning, sendErrorHandlingInfoCalledTimes) => {
      spyOn((component as any).handlerService, 'toggleWarning');
      spyOn(component as any, 'sendErrorHandlingInfo');

      // when warning is changed in state, the subscribe from setError will be triggerd
      store.setState({
        ...mockedState,
        Error: { error: mockedState.Error.error, warning: mockedWarning },
      });

      // Should see why is called multiple times
      expect((component as any).handlerService.toggleWarning).toHaveBeenCalledTimes(sendErrorHandlingInfoCalledTimes);
      //expect((component as any).handlerService.toggleWarning).toHaveBeenCalled();
      expect((component as any).sendErrorHandlingInfo).toHaveBeenCalledTimes(sendErrorHandlingInfoCalledTimes);
    });

  it('getAdditionalParametersForNewRelic', () => {
    spyOnProperty(UserConfig, 'TrimbleIdForEdit').and.returnValue('someId');

    component.selectedManufacturerName = 'manufacturerName';
    component.selectedProductLineName = 'productLineName';
    component.selectedProperties = [
      {
        property: 'someProperty1',
        selectedValue: {
          value: 'someValue1',
          disabled: false,
          displayValue: '',
          measureUnit: null,
          softSelected: false,
        },
      },
      {
        property: 'someProperty2',
        selectedValue: {
          value: 'someValue2',
          disabled: false,
          displayValue: '',
          measureUnit: null,
          softSelected: false,
        },
      },
    ];

    const result = (component as any).getAdditionalParametersForNewRelic();

    expect(result).toEqual({
      errorType: 'warning',
      issuedId: 'someId',
      manufacturer: 'manufacturerName',
      productLine: 'productLineName',
      someProperty1: 'someValue1',
      someProperty2: 'someValue2',
    });
  });

  it('getAdditionalParametersForNewRelic - not edit mode', () => {
    spyOnProperty(UserConfig, 'TrimbleIdForEdit').and.returnValue(undefined);
    component.selectedManufacturerName = undefined;
    component.selectedProductLineName = undefined;

    const result = (component as any).getAdditionalParametersForNewRelic();

    expect(result).toEqual({
      errorType: 'warning',
    });
  });

  it('disableUiInteractions', () => {
    spyOn((component as any).storeSelectedItem, 'dispatch');

    (component as any).disableUiInteraction();

    expect((component as any).storeSelectedItem.dispatch).toHaveBeenCalledWith(
      actions.foundTrimbleId({ trimbleId: null })
    );
    expect((component as any).storeFilters.dispatch).toHaveBeenCalledWith(
      actions.changeFiltersDisabledStatus({ newValue: true })
    );
    expect((component as any).productsStore.dispatch).toHaveBeenCalledWith(
      actions.showTreeViewLoadingScreen({ showTreeViewLoading: true, manufacturers: [], noContent: false })
    );
  });

  using
    .cases(['place', AptrinsicConstants.placeButton], ['edit', AptrinsicConstants.editButton])
    .it('primaryButtonMethod', (primaryButtonName, aptrinsicTag) => {
      component.consent = 'true';
      spyOn(component as any, 'sendSelectedItemDataToGainsight');
      spyOn((component as any).aptrinsicService, 'aptrinsicTrack');

      component.primaryButtonTextName = primaryButtonName;
      component.primaryButtonMethod();

      expect((component as any).aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(aptrinsicTag, {});
      expect((component as any).sendSelectedItemDataToGainsight).toHaveBeenCalledTimes(1);
    });

  it('sendErrorHandlingInfo', () => {
    const info = 'testInfo';
    const type = 'testType';

    spyOn((component as any).aptrinsicService, 'aptrinsicTrack');

    (component as any).sendErrorHandlingInfo(info, type);

    expect((component as any).aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(AptrinsicConstants.tagErrorEvent, {
      [AptrinsicConstants.tagType]: type,
      [AptrinsicConstants.tagInfo]: info,
    });
  });

  using.cases([true, 1], [false, 0]).it('secondaryButtonMethod', (enableButtonValue, expectedCallTimes) => {
    component.enablePrimaryButton = enableButtonValue;
    component.consent = 'true';
    spyOn(component as any, 'sendSelectedItemDataToGainsight');
    spyOn((component as any).aptrinsicService, 'aptrinsicTrack');

    component.secondaryButtonMethod();

    expect((component as any).aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(
      AptrinsicConstants.cancelButton,
      {}
    );
    expect((component as any).sendSelectedItemDataToGainsight).toHaveBeenCalledTimes(expectedCallTimes);
  });

  it('sendSelectedItemDataToGainsight', () => {
    const manufacturerName = 'testManufacturer';
    const productLineName = 'testProductLine';
    const properties = [{ property: 'type', selectedValue: { displayValue: 'test' } }];

    const propertyName = properties[0].property.charAt(0).toUpperCase() + properties[0].property.slice(1);
    const parameter = {
      [AptrinsicConstants.selectedManufacturer]: manufacturerName,
      [AptrinsicConstants.selectedProductLine]: productLineName,
      [propertyName]: properties[0].selectedValue.displayValue,
    };

    component.selectedManufacturerName = manufacturerName;
    component.selectedProductLineName = productLineName;
    component.selectedProperties = properties as SelectedItem[];

    spyOn((component as any).aptrinsicService, 'aptrinsicTrack');

    (component as any).sendSelectedItemDataToGainsight();

    expect((component as any).aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(
      AptrinsicConstants.selectedElement,
      parameter
    );
  });

  it('setupDataSharing', () => {
    let emittedConsent = undefined;
    (component as any).gainsightHelper.consent = new BehaviorSubject(true);
    (component as any).gainsightHelper.consent.subscribe((consent: any) => (emittedConsent = consent));
    const spy = spyOn((component as any).gainsightHelper, 'setupDataSharing');

    (component as any).setupDataSharing();

    expect(spy).toHaveBeenCalled();
    expect(emittedConsent).toBeTruthy();
  });
});
