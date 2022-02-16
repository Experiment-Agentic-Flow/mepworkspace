/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PropertiesTableComponent } from './properties-table.component';
import { of } from 'rxjs';
import * as fromESActions from '../+state/elementselector-shell.actions';
import { Store } from '@ngrx/store';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DevextremeTestDoublesModule, DxListTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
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
import { Property } from '@hcworkspace/teklamep/shared/data-access-msds';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';

import { PropertiesTableComponentMocks } from './properties-table.component.mocks';
import { QueryList } from '@angular/core';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import {
  ErrorState,
  TreeViewState,
  SelectablePropertiesState,
  FiltersState,
  TrimbleIdState,
  EditComponentState,
} from '../+state/elementselector-shell.reducer';

describe('PropertiesTableComponent', () => {
  let store: MockStore<{
    Error: ErrorState;
    TreeView: TreeViewState;
    SelectableProperties: SelectablePropertiesState;
    Filters: FiltersState;
    TrimbleId: TrimbleIdState;
    EditComponent: EditComponentState;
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
    isComponentLoading: false,
  };

  const property: Property = {
    propertyName: 'Type',
    searchMode: 'contains',
    translationKey: 'type',
  };

  const mockedState = {
    Error: {
      error: newValue,
      warning: { name: newValue, type: newValue },
    },
    TreeView: {
      manufacturers: testManufacturers,
      noContent: noDataWarning,
      showTreeViewLoading: false,
    },
    SelectableProperties: {
      selectablePropertiesContent: testSelectablePropContent,
      selectablePropertiesHeader: testSelectablePropHeader,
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
      isCompononentLoading: false,
    },
  };

  const mockGetManufacturersAndProductLines = jasmine.createSpyObj('DataAccessMsdsService', [
    'getManufacturersAndProductLines',
  ]);

  mockGetManufacturersAndProductLines.getManufacturersAndProductLines.and.returnValue(of([]));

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
          provide: 'msdsApiUrl',
          useValue: '',
        },
        {
          provide: 'topazV3ApiUrl',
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

  // TODO: DDU - check tests after AD changes on 1899
  // using
  // .cases(
  //   ['test', 1, 0, true],
  //   ['test', 0, 1, false],
  //   [null, 0, 0, true],
  //   [null, 0, 0, false]
  // )
  // .it(
  //   'check if there is content or not',
  //   (
  //     selectedProductLineId,
  //     nrOfCallsForNoDataError,
  //     nrOfCallsForNoDisplayDataWarning,
  //     noDataContent
  //   ) => {
  //     store.setState({
  //       ...mockedState,
  //       SelectableProperties: {
  //         selectablePropertiesContent: null,
  //         selectablePropertiesHeader: null,
  //         components: [],
  //         showSelectablePropertiesLoading: false,
  //         noContent: noDataContent
  //       }
  //     });

  //     spyOn(component as any, 'resetDataAndTrimbleId').and.callFake(() => {});
  //     component.selectedProductLineId = selectedProductLineId;
  //     const spyWarning = spyOn(errorService, 'noDataError');
  //     const spyNoWarning = spyOn(errorService, 'noDisplayDataWarning');

  //     component.ngOnInit();

  //     expect(spyWarning).toHaveBeenCalledTimes(nrOfCallsForNoDataError);
  //     expect(spyNoWarning).toHaveBeenCalledTimes(
  //       nrOfCallsForNoDisplayDataWarning
  //     );
  //   }
  // );

  it('test ngAfterViewInit without edit mode', () => {
    component.ngAfterViewInit();

    expect((component as any).initialPreselection).toBe(false);
    expect((component as any).editElement).toBe(undefined);
    expect((component as any).editcomponentId).toBe(undefined);
  });

  it('test ngAfterViewInit in edit mode', () => {
    store.setState({
      ...mockedState,
      EditComponent: testEditComponent,
    });

    component.ngAfterViewInit();

    expect((component as any).initialPreselection).toBe(true);
    expect((component as any).editElement).toEqual(testEditComponent.editComponent);
    expect((component as any).editcomponentId).toBe(
      UserConfig.UseTopazV3 ? testEditComponent.editComponent.componentId : testEditComponent.editComponent.id
    );
  });

  it('test preselect element edit mode - initial preselection false', () => {
    const event = {};

    const emptyProperty = new Property();
    const propertyIndex = 0;

    (component as any).initialPreselection = false;

    component.preselectElement(event, emptyProperty, propertyIndex);

    expect((component as any).initialPreselection).toBe(false);
    expect((component as any).countPreselect).toBe(0);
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

      component.preselectElement(event, property, propertyIndex);

      expect((component as any).initialPreselection).toBe(true);
      expect((component as any).countPreselect).toBe(0);
    });

  using
    .cases(
      [PropertiesTableComponentMocks.valuesForEditProperties, 0],
      [PropertiesTableComponentMocks.valuesForEditPropertiesWithoutSelectedValue, 0],
      [PropertiesTableComponentMocks.valuesForEditProperties, 1]
    )
    .it('test preselect element edit mode', (renderedItems, countPreselect) => {
      const event = PropertiesTableComponentMocks.getEventForPreselection(
        renderedItems,
        PropertiesTableComponentMocks.valuesForEditProperties
      );
      const propertyIndex = 0;

      spyOn((component as any).utilService, 'populatePropertySet').and.returnValue(
        PropertiesTableComponentMocks.valueForSelectableProp[property.propertyName]
      );
      spyOn(component as any, 'selectDeselectElement');

      (component as any).initialPreselection = true;
      (component as any).countPreselect = countPreselect;

      component.preselectElement(event, property, propertyIndex);

      expect((component as any).utilService.populatePropertySet).toHaveBeenCalledTimes(1);
      expect((component as any).selectDeselectElement).toHaveBeenCalledTimes(1);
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
    spyOn((component as any).storeTrimbleId, 'dispatch');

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
      [PropertiesTableComponentMocks.selectableProps, 'Type', false],
      [PropertiesTableComponentMocks.selectableProps, 'Diameter', true]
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
        component.selectedProductLineId = selectedProductLineId;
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

      spyOnProperty(component, 'DxListComponents', 'get').and.returnValue(dxListComponentsMock);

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
          item() {
            return 1;
          },
        },
        {
          getElementsByClassName(name: string) {
            return name;
          },
        },
        0,
        undefined,
      ],
      [
        true,
        { selectedItems: [{ test: 'test' }] },
        1,
        {
          item() {
            return 1;
          },
        },
        {
          getElementsByClassName(name: string) {},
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
      [PropertiesTableComponentMocks.selectedItem, 1, 'Test', 'Type', '']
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

  it('test clear Previous Filters', () => {
    component.properties = [{ propertyName: 'Type' }, { propertyName: 'Diameter' }];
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
        ['Diameter1'],
        ['Type', 'Diameter2'],
      ],
      [
        PropertiesTableComponentMocks.selectedItems,
        PropertiesTableComponentMocks.selectedTypeItem,
        true,
        ['Type'],
        ['Diameter1', 'Diameter2'],
      ],
      [
        PropertiesTableComponentMocks.selectedTypeItem,
        PropertiesTableComponentMocks.selectedItems,
        false,
        ['Type', 'Diameter1'],
        ['Diameter2'],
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
        component.properties = [{ propertyName: 'Type' }, { propertyName: 'Diameter1' }, { propertyName: 'Diameter2' }];
        component.selectedItem = {
          selectedValue: {
            value: '12',
            displayValue: '12',
            disabled: false,
            softSelected: false,
            measureUnit: MeasureUnit.mm,
          },
          property: 'Diameter1',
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
        spyOn((component as any).storeTrimbleId, 'dispatch').and.callThrough();

        (component as any).makeSoftSelection();

        expect((component as any).storeTrimbleId.dispatch).toHaveBeenCalledWith(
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

  using
    .cases(
      [
        PropertiesTableComponentMocks.softSelectedItem,
        PropertiesTableComponentMocks.selectedDiameterItem,
        UserConfig.UseTopazV3
          ? PropertiesTableComponentMocks.componentsQueryResultWithCorrectTrimbleIdTopazV3
          : PropertiesTableComponentMocks.componentsQueryResultWithCorrectTrimbleId,
        '46365c0c-9c48-49c4-a3d2-6db6165399a9',
      ],
      [
        PropertiesTableComponentMocks.softSelectedItem,
        PropertiesTableComponentMocks.selectedDiameterItem,
        UserConfig.UseTopazV3
          ? PropertiesTableComponentMocks.componentsQueryResultWithoutTrimbleIdTopazV3
          : PropertiesTableComponentMocks.componentsQueryResultWithoutTrimbleId,
        '',
      ]
    )
    .it('test findTrimbleIdBasedOnProperties', (softSelectedItems, selectedItems, dataList, expectedFoundTrimbleId) => {
      component.dataLists = dataList;

      component.properties = [{ propertyName: 'Type' }, { propertyName: 'Diameter1Description' }];
      component.selectedItems = selectedItems;

      const foundtrimbleIdResult = (component as any).findTrimbleIdBasedOnProperties(softSelectedItems);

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
        UserConfig.UseTopazV3
          ? PropertiesTableComponentMocks.selectedItemsForFilteringTopazV3
          : PropertiesTableComponentMocks.selectedItemsForFiltering,
        PropertiesTableComponentMocks.unselectedColumns,
        UserConfig.UseTopazV3
          ? PropertiesTableComponentMocks.selectablePropertiesForFilteringTopazV3
          : PropertiesTableComponentMocks.selectablePropertiesForFiltering,
        UserConfig.UseTopazV3
          ? PropertiesTableComponentMocks.expectedSelectablePropertiesForFilteringTopazV3
          : PropertiesTableComponentMocks.expectedSelectablePropertiesForFiltering,
        UserConfig.UseTopazV3
          ? PropertiesTableComponentMocks.dataQueryResultForFilteringTopazV3
          : PropertiesTableComponentMocks.dataQueryResultWithcCompletProperties,
      ],
      [[], [], {}, {}, []],
      [
        UserConfig.UseTopazV3
          ? PropertiesTableComponentMocks.selectedItemsForFilteringTopazV3
          : PropertiesTableComponentMocks.selectedItemsForFiltering,
        PropertiesTableComponentMocks.unselectedColumns,
        UserConfig.UseTopazV3
          ? PropertiesTableComponentMocks.selectablePropertiesForFilteringTopazV3
          : PropertiesTableComponentMocks.selectablePropertiesForFiltering,
        UserConfig.UseTopazV3
          ? PropertiesTableComponentMocks.expectedSelectablePropertiesWithDisableElementTopazV3
          : PropertiesTableComponentMocks.expectedSelectablePropertiesWithDisableElement,
        UserConfig.UseTopazV3
          ? PropertiesTableComponentMocks.dataQueryResultWithoutDiam1PropertiesTopazV3
          : PropertiesTableComponentMocks.dataQueryResultWithoutDiam1Properties,
      ]
    )
    .it(
      'test filterUnselectedColumns',
      (selectedItems, unselectedColumns, selectableProperties, expectedSelectableProperties, dataLists) => {
        component.selectedItems = selectedItems;
        component.unselectedProperties = unselectedColumns;
        component.selectedProperties = ['Type', 'Diameter2Description', 'Diameter3Description'];
        component.selectableProperties = selectableProperties;
        component.dataLists = dataLists;

        (component as any).filterUnselectedColumns();

        expect(component.selectableProperties).toEqual(expectedSelectableProperties);
      }
    );

  using
    .cases(
      [
        UserConfig.UseTopazV3
          ? PropertiesTableComponentMocks.selectedItemsForFilteringTopazV3
          : PropertiesTableComponentMocks.selectedItemsForFiltering,
        PropertiesTableComponentMocks.selectedColumns,
        UserConfig.UseTopazV3
          ? PropertiesTableComponentMocks.expectedSelectablePropertiesForFilteringTopazV3
          : PropertiesTableComponentMocks.expectedSelectablePropertiesForFiltering,
        UserConfig.UseTopazV3
          ? PropertiesTableComponentMocks.selectablePropsForFilterColumnsTopazV3
          : PropertiesTableComponentMocks.selectablePropsForFilterColumns,
        UserConfig.UseTopazV3
          ? PropertiesTableComponentMocks.dataQueryResultForFilteringTopazV3
          : PropertiesTableComponentMocks.dataQueryResultWithcCompletProperties,
      ],
      [[], [], {}, {}, []],
      [
        UserConfig.UseTopazV3
          ? PropertiesTableComponentMocks.selectedItemsForFilteringTopazV3
          : PropertiesTableComponentMocks.selectedItemsForFiltering,
        PropertiesTableComponentMocks.selectedColumns,
        UserConfig.UseTopazV3
          ? PropertiesTableComponentMocks.expectedSelectablePropertiesForFilteringTopazV3
          : PropertiesTableComponentMocks.expectedSelectablePropertiesForFiltering,
        UserConfig.UseTopazV3
          ? PropertiesTableComponentMocks.selectablePropsForFilterColumns2TopazV3
          : PropertiesTableComponentMocks.selectablePropsForFilterColumns2,
        UserConfig.UseTopazV3
          ? PropertiesTableComponentMocks.dataQueryResultWithoutDiam2PropertiesTopazV3
          : PropertiesTableComponentMocks.dataQueryResultWithoutDiam2Properties,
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

  it('test if focus is passes', () => {
    spyOn(component, 'passFocus').and.callThrough();
    spyOn(PropertiesTableComponentMocks.divMock, 'focus');
    spyOn(document, 'getElementById').and.returnValue({
      getElementsByClassName: () => {
        return PropertiesTableComponentMocks.collectionMock;
      },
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
