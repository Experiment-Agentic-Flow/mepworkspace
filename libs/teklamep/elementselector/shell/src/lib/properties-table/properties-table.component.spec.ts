/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import * as util from '@hcworkspace/teklamep/elementselector/util';
import { PropertiesTableComponent } from './properties-table.component';
import { of } from 'rxjs';
import * as fromESActions from '../+state/elementselector-shell.actions';
import { Store } from '@ngrx/store';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import {
  DevextremeTestDoublesModule,
  DxListTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { using } from 'jasmine-test-cases';
import { TeklamepSharedLoadingScreenModule } from '@hcworkspace/teklamep/shared/loading-screen';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import {
  MeasureUnit,
  keyCodes,
  emptyString,
  noProductLinesMessage,
  noResults,
  noDataToDisplay,
  UtilsService,
  SelectableProperties,
} from '@hcworkspace/teklamep/elementselector/util';
import { Property } from '@hcworkspace/teklamep/shared/content-service';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';
import * as errorUtil from '@hcworkspace/teklamep/shared/utils/error-config';

import { PropertiesTableComponentMocks } from './properties-table.component.mocks';
import { QueryList } from '@angular/core';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import {
  TreeViewState,
  SelectablePropertiesState,
  FiltersState,
  EditComponentState,
  SelectedItemState,
} from '../+state/elementselector-shell.reducer';

describe('PropertiesTableComponent', () => {
  let store: MockStore<{
    treeView: TreeViewState;
    selectableProperties: SelectablePropertiesState;
    filters: FiltersState;
    editComponent: EditComponentState;
    selectedItem: SelectedItemState;
  }>;
  let component: PropertiesTableComponent;
  let fixture: ComponentFixture<PropertiesTableComponent>;
  let translate: TranslocoService;
  let errorService: ErrorHandlerService;

  const newValue = 'test_value';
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

  const testEditComponent = {
    editComponent: { id: '2ed9d27e-f4e1-4c5f-b7ed-495bcb45d344', componentId: '2ed9d27e-f4e1-4c5f-b7ed-495bcb45d344' },
    commonProperties: { manufacturerName: 'test' },
    isComponentLoading: false,
    initialPreselection: false,
  };

  const property: Property = {
    propertyName: 'type',
    searchMode: 'contains',
    translationKey: 'type',
  };

  const testCommonPropertiesNotEqual = {
    height1Description: '100',
    manufacturerName: 'Trimble Generic',
    productClass: 'duct',
    productLine: 'Unspecified Ventilation Ducts',
    productType: 'Rectandular Duct',
    shape: 'Rectangular',
    type: 'Aluminium',
    width1Description: '100',
  };

  const testCommonPropertiesPartially = {
    height1Description: '90',
    manufacturerName: 'Trimble Generic',
    productClass: 'duct',
    productLine: 'Unspecified Ventilation Ducts',
    productType: 'Rectandular Duct',
    shape: 'Rectangular',
    type: 'Aluminium'
  };

  const testCommonPropertiesEqual = {
    height1Description: '90',
    manufacturerName: 'Trimble Generic',
    productClass: 'duct',
    productLine: 'Unspecified Ventilation Ducts',
    productType: 'Rectandular Duct',
    shape: 'Rectangular',
    type: 'Aluminium',
    width1Description: '100',
  };

  const testSelectedItems: util.SelectedItem[] = [
    {
      property: 'type',
      selectedValue: {
        disabled: false,
        displayValue: 'Aluminium',
        measureUnit: 0,
        softSelected: false,
        sortingValue: undefined,
        value: 'Aluminium',
      },
    },
    {
      property: 'width1Description',
      selectedValue: {
        disabled: false,
        displayValue: '100 mm',
        measureUnit: MeasureUnit.mm,
        softSelected: false,
        sortingValue: undefined,
        value: '100',
      },
    },
    {
      property: 'height1Description',
      selectedValue: {
        disabled: false,
        displayValue: '90 mm',
        measureUnit: MeasureUnit.mm,
        softSelected: false,
        sortingValue: undefined,
        value: '90',
      },
    },
  ];

  const mockedState = {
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
      isCompononentLoading: false,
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
      imports: [
        TranslocoTestingModule,
        DevextremeTestDoublesModule,
        TeklamepSharedLoadingScreenModule,
        HttpClientTestingModule,
      ],
      declarations: [PropertiesTableComponent],
      providers: [
        provideMockStore({ initialState: mockedState }),
        {
          provide: 'topazV3ApiUrl',
          useValue: '',
        },
        {
          provide: 'predefinedServiceUrl',
          useValue: '',
        },
        UtilsService,
        ErrorHandlerService,
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false },
          },
        },
      ],
    }).compileComponents();
    store = TestBed.inject<
      Store<{
        treeView: TreeViewState;
        selectableProperties: SelectablePropertiesState;
        filters: FiltersState;
        editComponent: EditComponentState;
        selectedItem: SelectedItemState;
      }>
    >(Store) as MockStore<{
      treeView: TreeViewState;
      selectableProperties: SelectablePropertiesState;
      filters: FiltersState;
      editComponent: EditComponentState;
      selectedItem: SelectedItemState;
    }>;

    jasmine.clock().uninstall();
    jasmine.clock().install();

    fixture = TestBed.createComponent(PropertiesTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.properties = PropertiesTableComponentMocks.propertiesMock;
    translate = TestBed.inject(TranslocoService);
    errorService = TestBed.inject(ErrorHandlerService);
  });

  afterEach(() => {
    jasmine.clock().uninstall();
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('test on init show warning', () => {
    (component as any).handlerService = errorService;
    spyOn(errorService, 'toggleWarning');
    store.setState({
      ...mockedState,
      selectableProperties: {
        selectablePropertiesContent: testSelectablePropContent,
        selectablePropertiesHeader: testSelectablePropHeader,
        components: [],
        showSelectablePropertiesLoading: false,
        noContent: true,
      },
      editComponent: testEditComponent,
    });

    expect(errorService.toggleWarning).toHaveBeenCalledTimes(1);
    expect(errorService.toggleWarning).toHaveBeenCalledWith(errorUtil.noDataWarning);
  });

  it('test ngAfterViewInit with common properties', () => {
    store.setState({
      ...mockedState,
      editComponent: {
        commonProperties: testEditComponent.commonProperties,
        editComponent: undefined,
        isComponentLoading: false,
        initialPreselection: true,
      },
    });

    component.ngAfterViewInit();

    expect((component as any).initialPreselection).toBe(true);
    expect((component as any).commonProperties).toEqual(testEditComponent.commonProperties);
    expect((component as any).editElement).toBeUndefined();
  });

  it('test preselect element edit mode - initial preselection false', () => {
    const event = {};

    const emptyProperty = new Property();
    const propertyIndex = 0;

    (component as any).initialPreselection = false;

    component.preselectElement(event, emptyProperty, propertyIndex);

    expect((component as any).initialPreselection).toBe(false);
  });

  it('should get catalog article data template based on contributors list', () => {
    const contributors = [
      {
        provider: 'not stabi',
      },
      {
        provider: 'stabi',
      },
    ];
    const expectedTemplate = 'contributors[1].data.templateAttributes';

    const template = (component as any).getCatalogArticleDataTemplate(contributors);

    expect(template).toEqual(expectedTemplate);
  });

  using
    .cases(
      [undefined, undefined],
      [null, null],
      [[], []],
      [[PropertiesTableComponentMocks.valuesForEditProperties[0]], []],
      [
        PropertiesTableComponentMocks.valuesForEditProperties,
        [PropertiesTableComponentMocks.valuesForEditProperties[1]],
      ],
      [PropertiesTableComponentMocks.valuesForEditProperties, PropertiesTableComponentMocks.valuesForEditProperties]
    )
    .it('test preselect element edit mode - initial preselection no data in component', (dataSource, items) => {
      const event = PropertiesTableComponentMocks.getEventForPreselection(items, dataSource);
      const propertyIndex = 0;

      (component as any).initialPreselection = true;
      spyOn((component as any).utilService, 'populatePropertySet');
      spyOn((component as any).contentService, 'getComponentContributors').and.returnValue({
        data: { templateAttributes: {} },
      });

      component.preselectElement(event, property, propertyIndex);

      expect((component as any).initialPreselection).toBe(true);
    });

  using
    .cases(
      [PropertiesTableComponentMocks.valuesForEditProperties, PropertiesTableComponentMocks.valuesForEditProperties, 1],
      [
        PropertiesTableComponentMocks.valuesForEditProperties,
        PropertiesTableComponentMocks.valuesForEditPropertiesManyEntries,
        0,
      ],
      [PropertiesTableComponentMocks.valuesForEditProperties, ['test'], 0]
    )
    .it('test preselect element edit mode', (renderedItems, dataSource, countSelection) => {
      const event = PropertiesTableComponentMocks.getEventForPreselection(renderedItems, dataSource);
      const propertyIndex = 0;

      spyOn((component as any).utilService, 'populatePropertySet').and.returnValue(
        PropertiesTableComponentMocks.valueForSelectableProp[property.propertyName][0]
      );
      spyOn((component as any).contentService, 'getComponentContributors').and.returnValue({
        data: { templateAttributes: {} },
      });
      spyOn(component as any, 'selectDeselectElement');
      spyOn(event.component, 'selectItem');

      (component as any).initialPreselection = true;

      component.preselectElement(event, property, propertyIndex);

      expect((component as any).utilService.populatePropertySet).toHaveBeenCalledTimes(1);
      expect((component as any).selectDeselectElement).toHaveBeenCalledTimes(countSelection);
      expect(event.component.selectItem).toHaveBeenCalledTimes(countSelection);
    });

  using
    .cases([undefined, 0], [1, 1])
    .it('test select/deselect event', (trySelectTimeout, expectedClearTimeoutCalledTimes) => {
      spyOn(component as any, 'selectDeselectElement');
      component.trySelectTimeout = trySelectTimeout;
      const event = {
        itemData: PropertiesTableComponentMocks.itemMock,
      };
      const propertyIndex = 1;
      spyOn(window, 'clearTimeout');

      (component as any).selectDeselectEvent(event, property, propertyIndex);

      expect((component as any).selectDeselectElement).toHaveBeenCalledWith(
        event.itemData,
        property.propertyName,
        propertyIndex
      );
      expect(window.clearTimeout).toHaveBeenCalledTimes(expectedClearTimeoutCalledTimes);
    });

  it('test reset data and Trimble id', () => {
    spyOn((component as any).selectedItemStore, 'dispatch');

    component.resetDataAndTrimbleId();

    expect(component.selectedItems).toEqual([]);
    expect(component.selectedProperties).toEqual([]);
    expect(component.unselectedProperties).toEqual([]);
    component.properties.forEach((prop) => {
      expect(component.searchValuesMap[prop.propertyName]).toEqual('');
    });
  });

  using
    .cases(
      [PropertiesTableComponentMocks.selectableProps, 'type', false],
      [PropertiesTableComponentMocks.selectableProps, 'diameter', true]
    )
    .it('test if no productline is selected', (selectableProps, propName, expectedResult) => {
      component.selectableProperties = selectableProps;
      spyOn(component, 'noPropertiesContent').and.callThrough();

      const result = component.noPropertiesContent(propName);

      expect(component.noPropertiesContent).toHaveBeenCalled();
      expect(result).toEqual(expectedResult);
    });

  using
    .cases(
      [{ event: { value: 'FlexPipe' } }, false],
      [{ event: { keyCode: keyCodes.BackSpace } }, true],
      [{ event: { keyCode: keyCodes.Delete } }, true]
    )
    .it('test TextBox value changed event', (event, expectedIsDeselection) => {
      component.isDeselection = true;

      component.onTxtBoxChange(event);

      expect(component.isDeselection).toEqual(expectedIsDeselection);
    });

  using
    .cases(
      [true, false, false, emptyString, 0],
      [false, false, false, noProductLinesMessage, 1],
      [false, true, true, noResults, 1],
      [false, true, false, noDataToDisplay, 1]
    )
    .it(
      'set placeholder',
      (showLoadingScreenOnSelectableProperties, selectedProductLineId, dataExist, expectedResult, noOfCalls) => {
        component.showLoadingScreenOnSelectableProperties = showLoadingScreenOnSelectableProperties;
        component.selectedProductLineName = selectedProductLineId;
        component.dataExist = dataExist;

        spyOn((component as any).translate, 'selectTranslateObject').and.returnValue(of(expectedResult));

        const result = component.setPlaceholder();

        expect((component as any).translate.selectTranslateObject).toHaveBeenCalledTimes(noOfCalls);
        expect(result).toEqual(expectedResult);
      }
    );

  using
    .cases(
      [PropertiesTableComponentMocks.selectableItems, false],
      [PropertiesTableComponentMocks.selectableItem, true],
      [undefined, false]
    )
    .it('test if list has one item left', (listItems, expectedResult) => {
      const index = 0;
      spyOn(component as any, 'getListComponent').and.returnValue({
        selectedItems: undefined,
        items: listItems,
      });
      spyOn(component as any, 'hasOneItemLeft').and.callThrough();

      const result = (component as any).hasOneItemLeft(index);

      expect(result).toEqual(expectedResult);
    });

  using
    .cases([0, new DxListTestDoubleComponent()], [3, undefined])
    .it('test if we get list components', (index, expectedResult) => {
      const dxListComponentsMock: QueryList<DxListTestDoubleComponent> = new QueryList<DxListTestDoubleComponent>();
      dxListComponentsMock.reset([new DxListTestDoubleComponent(), new DxListTestDoubleComponent()]);

      (component.dxListComponents as any) = dxListComponentsMock;

      const result = (component as any).getListComponent(index);

      expect(result).toEqual(expectedResult);
    });

  using.cases([0], [1], [2]).it('test on enter press', (itemsLeft) => {
    component.isDeselection = true;
    spyOn(component as any, 'hasOneItemLeft').and.returnValue(itemsLeft === 1);
    const elementMock = document.createElement('input');
    elementMock.focus();
    spyOn(document.activeElement as HTMLElement, 'blur');

    component.onEnterPress(0);

    expect((document.activeElement as HTMLElement).blur).toHaveBeenCalledTimes(itemsLeft === 1 ? 1 : 0);
    expect(component.isDeselection).toEqual(itemsLeft !== 1);
  });

  it('test if selection is removed empty event', () => {
    spyOn(component as any, 'selectDeselectElement');
    spyOn(component as any, 'passFocus');
    const event = {};

    component.onRemove(event, property.propertyName, 0);

    expect(component.searchValuesMap[property.propertyName]).toBe(undefined);
    expect(component.passFocus).toHaveBeenCalledTimes(0);
  });

  using
    .cases([PropertiesTableComponentMocks.keyUpEvent], [PropertiesTableComponentMocks.keyDownEvent])
    .it('test if selection is removed', (event) => {
      spyOn(component as any, 'selectDeselectElement');
      spyOn(component as any, 'passFocus');
      (component as any).selectedItems = PropertiesTableComponentMocks.selectedItemInList;

      component.onRemove(event, property.propertyName, 0);

      expect((component as any).selectDeselectElement).toHaveBeenCalledWith(
        component.selectedItems.find((selectedItem) => selectedItem.property === property.propertyName).selectedValue,
        property.propertyName,
        0
      );
      expect(component.searchValuesMap[property.propertyName]).toEqual(event.value);
      expect(component.passFocus).toHaveBeenCalledTimes(event.event.type === 'keyup' ? 1 : 0);
    });

  using
    .cases(
      [PropertiesTableComponentMocks.keyDownEventCode38, 1],
      [PropertiesTableComponentMocks.keyDownEventCode40, 1],
      [PropertiesTableComponentMocks.keyDownEventCodeUndefined, 0]
    )
    .it('test key down event handler', (event, expectedResult) => {
      spyOn(event.element.nextElementSibling, 'focus');

      component.keyDownEvent(event);

      expect(event.element.nextElementSibling.focus).toHaveBeenCalledTimes(expectedResult);
    });

  using
    .cases(
      [{ items: { length: 0 }, noDataText: 'No results' }, true],
      [{ items: { length: 1 }, noDataText: 'No results' }, false],
      [{ items: { length: 0 }, noDataText: 'No productline selected' }, false],
      [undefined, false]
    )
    .it('test if no results are displayed', (listComponent, expectedResult) => {
      spyOn(component as any, 'getListComponent').and.returnValue(listComponent);
      spyOn(component, 'noResultsDisplayed').and.callThrough();
      spyOn((component as any).translate, 'selectTranslateObject').and.returnValue(of('No results'));

      const result = component.noResultsDisplayed(0);

      expect(result).toEqual(expectedResult);
    });

  using
    .cases(
      [true, undefined, 1, undefined, undefined, 0, undefined],
      [false, undefined, 0, undefined, undefined, 0, undefined],
      [true, { selectedItems: [{ test: 'test' }] }, 1, undefined, undefined, 0, undefined],
      [
        true,
        { selectedItems: [{ test: 'test' }] },
        1,
        {
          item: () => 1,
        },
        {
          getElementsByClassName: (name: string) => name,
        },
        0,
        undefined,
      ],
      [
        true,
        { selectedItems: [{ test: 'test' }] },
        1,
        {
          item: () => 1,
        },
        {
          getElementsByClassName: (name: string) => name,
        },
        1,
        document.createElement('div'),
      ]
    )
    .it(
      'test Visual Deselect',
      (
        isDeselection,
        itemsFromAprop,
        getListComponentCalledTimes,
        elementsReturned: HTMLCollectionOf<Element>,
        elementReturned: HTMLElement,
        removeClassCalledTimes,
        element
      ) => {
        component.isDeselection = isDeselection;
        spyOn(component as any, 'getListComponent').and.returnValue(itemsFromAprop);

        spyOn(document, 'getElementById').and.returnValue(elementReturned);

        if (elementReturned) {
          spyOn(elementReturned, 'getElementsByClassName').and.returnValue(elementsReturned);
        }

        if (elementsReturned) {
          spyOn(elementsReturned, 'item').and.returnValue(element);
          if (element) {
            spyOn(element.classList, 'remove').and.callFake(() => {});
          }
        }

        component.visualDeselect(0);

        expect((component as any).getListComponent).toHaveBeenCalledTimes(getListComponentCalledTimes);
        if (elementsReturned && element) {
          expect(element.classList.remove).toHaveBeenCalledTimes(removeClassCalledTimes);
        }
      }
    );

  using
    .cases(
      [null, 0, undefined, undefined, {}],
      [{ value: undefined }, 0, undefined, undefined, {}],
      [{ value: '-' }, 0, undefined, undefined, {}],
      [PropertiesTableComponentMocks.selectedItem, 1, 'Test', 'type', '']
    )
    .it(
      'test Select Deselect Element',
      (
        selectedItem,
        methodsCalledTimes,
        selectedItemExpectedValue,
        selectedItemExpectedPropertyName,
        expectedSearchValuesMap
      ) => {
        component.selectedItem = undefined;
        component.searchValuesMap = {};
        const propertyIndex = 0;

        spyOn(component as any, 'clearPreviousFilters');
        spyOn(component as any, 'updateSelection');
        spyOn(component as any, 'filterUnselectedColumns');
        spyOn(component as any, 'filterSelectedColumns');
        spyOn(component as any, 'makeSoftSelection');
        spyOn((component as any).selectedItemStore, 'dispatch');

        (component as any).selectDeselectElement(selectedItem, property.propertyName, propertyIndex);

        expect((component as any).clearPreviousFilters).toHaveBeenCalledTimes(methodsCalledTimes);
        expect((component as any).updateSelection).toHaveBeenCalledTimes(methodsCalledTimes);
        expect((component as any).filterUnselectedColumns).toHaveBeenCalledTimes(methodsCalledTimes);
        expect((component as any).filterSelectedColumns).toHaveBeenCalledTimes(methodsCalledTimes);
        expect((component as any).makeSoftSelection).toHaveBeenCalledTimes(methodsCalledTimes);
        expect((component as any).selectedItemStore.dispatch).toHaveBeenCalledTimes(methodsCalledTimes);
        if (methodsCalledTimes !== 0) {
          const item = {
            selectedValue: selectedItem,
            property: property.propertyName,
          };
          expect((component as any).selectedItemStore.dispatch).toHaveBeenCalledWith(
            fromESActions.changeSelectedItemProperties({ item })
          );
        }
        if (selectedItemExpectedValue) {
          expect((component as any).selectedItem.selectedValue.value).toBe(selectedItemExpectedValue);
        }
        if (selectedItemExpectedPropertyName) {
          expect((component as any).selectedItem.property).toBe(selectedItemExpectedPropertyName);
        }
        if (expectedSearchValuesMap[property.propertyName]) {
          expect(component.searchValuesMap[property.propertyName]).toBe(expectedSearchValuesMap);
        }
      }
    );

  using
    .cases([false, [], 0, 2, 0], [true, [{ property: 'prop', selectedValue: undefined }], 1, 3, 0], [true, [], 0, 2, 1])
    .it(
      'test Select Deselect generic elements',
      (
        returnValueForFunction,
        selectedItems,
        expectedCallsForfindTrimbleIdForUnspecifiedPls,
        expectedCallsForDispatch,
        expectMakeSoftSelectionCall
      ) => {
        const selectedItem = PropertiesTableComponentMocks.selectedItem;
        component.selectedProductLineName = 'unspecifiedPls';
        component.selectedItems = selectedItems;
        component.selectableProperties = { prop1: [] };
        const propertyIndex = 0;

        spyOn(component as any, 'clearPreviousFilters');
        spyOn(component as any, 'updateSelection');
        spyOn(component as any, 'filterUnselectedColumns');
        spyOn(component as any, 'filterSelectedColumns');
        spyOn(component as any, 'makeSoftSelection');
        spyOn((component as any).selectedItemStore, 'dispatch');
        spyOn(component as any, 'findTrimbleIdForUnspecifiedPls');
        spyOn(component as any, 'selectedPropertiesNotContainCommonProperties').and.returnValue(returnValueForFunction);

        (component as any).selectDeselectElement(selectedItem, property.propertyName, propertyIndex);

        expect((component as any).clearPreviousFilters).toHaveBeenCalledTimes(1);
        expect((component as any).updateSelection).toHaveBeenCalledTimes(1);
        expect((component as any).filterUnselectedColumns).toHaveBeenCalledTimes(0);
        expect((component as any).filterSelectedColumns).toHaveBeenCalledTimes(0);
        expect((component as any).makeSoftSelection).toHaveBeenCalledTimes(expectMakeSoftSelectionCall);
        expect((component as any).findTrimbleIdForUnspecifiedPls).toHaveBeenCalledTimes(
          expectedCallsForfindTrimbleIdForUnspecifiedPls
        );
        expect((component as any).selectedItemStore.dispatch).toHaveBeenCalledTimes(expectedCallsForDispatch);
      }
    );

  it('test clear Previous Filters', () => {
    component.properties = [{ propertyName: 'type' }, { propertyName: 'diameter' }];
    component.selectableProperties = PropertiesTableComponentMocks.selectableProperties;

    (component as any).clearPreviousFilters();

    expect(component.selectableProperties[component.properties[0].propertyName][0].disabled).toBe(false);
    expect(component.selectableProperties[component.properties[0].propertyName][0].softSelected).toBe(false);
    expect(component.selectableProperties[component.properties[0].propertyName][1].disabled).toBe(false);
    expect(component.selectableProperties[component.properties[0].propertyName][1].softSelected).toBe(false);
    expect(component.selectableProperties[component.properties[1].propertyName][0].disabled).toBe(false);
    expect(component.selectableProperties[component.properties[1].propertyName][0].softSelected).toBe(false);
    expect(component.selectableProperties[component.properties[1].propertyName][1].disabled).toBe(false);
    expect(component.selectableProperties[component.properties[1].propertyName][1].softSelected).toBe(false);
  });

  using
    .cases(
      [
        PropertiesTableComponentMocks.selectedDiameter16Item,
        PropertiesTableComponentMocks.selectedDiameter12Item,
        false,
        ['diameter1'],
        ['type', 'diameter2'],
      ],
      [
        PropertiesTableComponentMocks.selectedItems,
        PropertiesTableComponentMocks.selectedTypeItem,
        true,
        ['type'],
        ['diameter1', 'diameter2'],
      ],
      [
        PropertiesTableComponentMocks.selectedTypeItem,
        PropertiesTableComponentMocks.selectedItems,
        false,
        ['type', 'diameter1'],
        ['diameter2'],
      ]
    )
    .it(
      'test Update Selection',
      (
        selectedItems,
        expectedSelectedItems,
        expectedIsDeselection,
        expectedSelectedProperties,
        expectedUnselectedproperties
      ) => {
        component.selectedItems = selectedItems;
        component.properties = [{ propertyName: 'type' }, { propertyName: 'diameter1' }, { propertyName: 'diameter2' }];
        component.selectedItem = {
          selectedValue: {
            value: '12',
            displayValue: '12',
            disabled: false,
            softSelected: false,
            measureUnit: MeasureUnit.mm,
          },
          property: 'diameter1',
        };

        (component as any).updateSelection();

        expect(selectedItems).toEqual(expectedSelectedItems);
        expect(component.isDeselection).toBe(expectedIsDeselection);
        expect(component.selectedProperties).toEqual(expectedSelectedProperties);
        expect(component.unselectedProperties).toEqual(expectedUnselectedproperties);
      }
    );

  using
    .cases(
      [[], PropertiesTableComponentMocks.selectablePropertiesWithOneDisabledTypeItem, 'testTrimbleId', 0],
      [['Type'], PropertiesTableComponentMocks.selectablePropertiesWithOneEnabledTypeItem, 'testTrimbleId', 1],
      [['Diameter1', 'Diameter2'], PropertiesTableComponentMocks.selectablePropertiesWithOneDisabledTypeItem, '', 0],
      [['Diameter1', 'Diameter2'], PropertiesTableComponentMocks.invalidTypeSelectableProp, '', 0]
    )
    .it(
      'test makeSoftSelection',
      (unselectedProperties, selectableProperties, expectedFoundTrimbleId, expectedCallTimes) => {
        component.unselectedProperties = unselectedProperties;
        component.selectableProperties = selectableProperties;
        spyOn(component as any, 'findTrimbleIdBasedOnProperties').and.returnValue('testTrimbleId');
        spyOn((component as any).selectedItemStore, 'dispatch').and.callThrough();

        (component as any).makeSoftSelection();

        expect((component as any).selectedItemStore.dispatch).toHaveBeenCalledWith(
          fromESActions.foundTrimbleId({ trimbleId: expectedFoundTrimbleId })
        );

        if (expectedCallTimes !== 0) {
          const softSelectedItem = selectableProperties[unselectedProperties[0]].find(
            (selectableProperty) => selectableProperty.disabled === false
          );
          softSelectedItem.softSelected = true;
          const item = {
            property: unselectedProperties[0],
            selectedValue: softSelectedItem,
          };
          expect((component as any).selectedItemStore.dispatch).toHaveBeenCalledWith(
            fromESActions.changeSelectedItemProperties({ item })
          );
        }
      }
    );

    it('makeSoftSelection - unspecified', () => {
      component.unselectedProperties = ['Type'];
      component.selectableProperties = PropertiesTableComponentMocks.selectablePropertiesWithOneTypeItem;
      component.selectedProductLineName="Unspecified";
      spyOn(component as any, 'findTrimbleIdForUnspecifiedPls').and.returnValue('testTrimbleId');
      spyOn((component as any).selectedItemStore, 'dispatch');

      (component as any).makeSoftSelection();

      expect((component as any).selectedItemStore.dispatch).toHaveBeenCalledWith(
        fromESActions.foundTrimbleId({ trimbleId: 'testTrimbleId' })
      );
    });

  using
    .cases(
      [
        PropertiesTableComponentMocks.softSelectedItem,
        PropertiesTableComponentMocks.selectedDiameterItem,
        PropertiesTableComponentMocks.componentsQueryResultWithCorrectTrimbleId,
        '46365c0c-9c48-49c4-a3d2-6db6165399a9',
      ],
      [
        PropertiesTableComponentMocks.softSelectedItem,
        PropertiesTableComponentMocks.selectedDiameterItem,
        PropertiesTableComponentMocks.componentsQueryResultWithoutTrimbleId,
        '',
      ]
    )
    .it('test findTrimbleIdBasedOnProperties', (softSelectedItems, selectedItems, dataList, expectedFoundTrimbleId) => {
      component.dataLists = dataList;

      component.properties = [{ propertyName: 'type' }, { propertyName: 'diameter1Description' }];
      component.selectedItems = selectedItems;

      const foundtrimbleIdResult = (component as any).findTrimbleIdBasedOnProperties(softSelectedItems);

      expect(foundtrimbleIdResult).toBe(expectedFoundTrimbleId);
    });

  it('test findTrimbleIdForUnspecifiedPls', () => {
    component.dataLists = PropertiesTableComponentMocks.componentsQueryResultWithCorrectTrimbleId;
    const expectedFoundTrimbleId =
      PropertiesTableComponentMocks.componentsQueryResultWithCorrectTrimbleId[0].componentId;

    const foundtrimbleIdResult = (component as any).findTrimbleIdForUnspecifiedPls();

    expect(foundtrimbleIdResult).toBe(expectedFoundTrimbleId);
  });

  using
    .cases(
      [PropertiesTableComponentMocks.softSelectedItem, false],
      [PropertiesTableComponentMocks.softSelectedDiameterItem, true],
      [PropertiesTableComponentMocks.selectedItemWithInvalidSelectedValue, true],
      [PropertiesTableComponentMocks.selectedItemWithInvalidDisplayValue, true],
      [[], true],
      [null, true]
    )
    .it('testShouldSearchAppear', (selectedItems, expectedShouldSearchAppearResult) => {
      component.selectedItems = selectedItems;

      const shouldSearchAppearResult = component.shouldSearchAppear(property.propertyName);

      expect(shouldSearchAppearResult).toBe(expectedShouldSearchAppearResult);
    });

  using
    .cases(
      [PropertiesTableComponentMocks.softSelectedItem, 'Cover'],
      [PropertiesTableComponentMocks.softSelectedDiameterItem, undefined],
      [PropertiesTableComponentMocks.selectedItemWithInvalidSelectedValue, undefined],
      [PropertiesTableComponentMocks.selectedItemWithInvalidDisplayValue, undefined],
      [[], undefined],
      [null, undefined]
    )
    .it('test getSelectedValue', (selectedItems, expectedGetSelectedValueResult) => {
      component.selectedItems = selectedItems;

      const getSelectedValueResult = component.getSelectedValue(property.propertyName);

      expect(getSelectedValueResult).toBe(expectedGetSelectedValueResult);
    });

  using
    .cases(
      [
        PropertiesTableComponentMocks.selectedItemsForFiltering,
        PropertiesTableComponentMocks.unselectedColumns,
        PropertiesTableComponentMocks.selectablePropertiesForFiltering,
        PropertiesTableComponentMocks.expectedSelectablePropertiesForFiltering,
        PropertiesTableComponentMocks.dataQueryResultForFiltering,
      ],
      [[], [], {}, {}, []],
      [
        PropertiesTableComponentMocks.selectedItemsForFiltering,
        PropertiesTableComponentMocks.unselectedColumns,
        PropertiesTableComponentMocks.selectablePropertiesForFiltering,
        PropertiesTableComponentMocks.expectedSelectablePropertiesWithDisableElement,
        PropertiesTableComponentMocks.dataQueryResultWithoutDiam1Properties,
      ]
    )
    .it(
      'test filterUnselectedColumns',
      (selectedItems, unselectedColumns, selectableProperties, expectedSelectableProperties, dataLists) => {
        component.selectedItems = selectedItems;
        component.unselectedProperties = unselectedColumns;
        component.selectedProperties = ['type', 'diameter2Description', 'diameter3Description'];
        component.selectableProperties = selectableProperties;
        component.dataLists = dataLists;

        (component as any).filterUnselectedColumns();

        expect(component.selectableProperties).toEqual(expectedSelectableProperties);
      }
    );

  using
    .cases(
      [
        PropertiesTableComponentMocks.selectedItemsForFiltering,
        PropertiesTableComponentMocks.selectedColumns,
        PropertiesTableComponentMocks.expectedSelectablePropertiesForFiltering,
        PropertiesTableComponentMocks.selectablePropsForFilterColumns,
        PropertiesTableComponentMocks.dataQueryResultForFiltering,
      ],
      [[], [], {}, {}, []],
      [
        PropertiesTableComponentMocks.selectedItemsForFiltering,
        PropertiesTableComponentMocks.selectedColumns,
        PropertiesTableComponentMocks.expectedSelectablePropertiesForFiltering,
        PropertiesTableComponentMocks.selectablePropsForFilterColumns2,
        PropertiesTableComponentMocks.dataQueryResultWithoutDiam2Properties,
      ]
    )
    .it(
      'test filterSelectedColumns',
      (selectedItems, selectedColumns, selectableProperties, expectedSelectableProperties, dataLists) => {
        component.selectedItems = selectedItems;
        component.selectedProperties = selectedColumns;
        component.selectableProperties = selectableProperties;
        component.dataLists = dataLists;

        (component as any).filterSelectedColumns();

        expect(component.selectableProperties).toEqual(expectedSelectableProperties);
      }
    );

  using
    .cases(
      [null, testSelectedItems, true],
      [testCommonPropertiesNotEqual, null, false],
      [testCommonPropertiesEqual, null, false],
      [testCommonPropertiesNotEqual, testSelectedItems, true],
      [testCommonPropertiesEqual, testSelectedItems, false],
      [testCommonPropertiesPartially, testSelectedItems, false]
    )
    .it('test selectedPropertiesNotContainCommonProperties', (commonProperties, selectedItems, expectedResult) => {
      component.selectedItems = selectedItems;
      component.selectableProperties = { type: [], height1Description: [], width1Description: [] };
      (component as any).commonProperties = commonProperties;

      const result = (component as any).selectedPropertiesNotContainCommonProperties();

      expect(result).toEqual(expectedResult);
    });

  it('test if focus is passes', () => {
    spyOn(component, 'passFocus').and.callThrough();
    spyOn(PropertiesTableComponentMocks.divMock, 'focus');
    spyOn(document, 'getElementById').and.returnValue({
      getElementsByClassName: () => PropertiesTableComponentMocks.collectionMock,
    } as unknown as HTMLElement);

    component.passFocus(0);
    jasmine.clock().tick(50);
    expect(PropertiesTableComponentMocks.divMock.focus).toHaveBeenCalledTimes(1);
  });

  using
    .cases(
      [true, PropertiesTableComponentMocks.selectableItem, 0],
      [false, PropertiesTableComponentMocks.selectableItems, 0],
      [false, PropertiesTableComponentMocks.selectableItem, 1]
    )
    .it('test try selection on textbox', (isDeselection, selectionItems, expectedCallTimes) => {
      spyOn(component as any, 'hasOneItemLeft').and.returnValue(selectionItems.length === 1);
      spyOn(component as any, 'getAvailableItems').and.returnValue(selectionItems);
      spyOn(component as any, 'selectDeselectElement');
      spyOn(component as any, 'getListComponent').and.returnValue({
        selectedItems: [],
      });
      component.isDeselection = isDeselection;
      const index = 0;
      const propertyName = 'Diameter';

      component.trySelectOnTextBox(propertyName, index);
      jasmine.clock().tick(200);

      expect((component as any).selectDeselectElement).toHaveBeenCalledTimes(expectedCallTimes);
    });
});
