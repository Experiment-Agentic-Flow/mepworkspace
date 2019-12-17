/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PropertiesTableComponent } from './properties-table.component';
import { of } from 'rxjs';
import * as fromESActions from '../+state/es-shell.actions';
import { Store } from '@ngrx/store';
import { TranslateModule } from '@ngx-translate/core';
import {
  // DxListModule,
  // DxTextBoxModule,
  // DxTooltipModule,
  DxListComponent
} from 'devextreme-angular';
import { SharedDevextremeTestDoublesModule } from '@contentselectorworkspacenew/shared/devextreme-test-doubles';
import { using } from 'jasmine-test-cases';
import { TranslateService } from '@ngx-translate/core';
import { UtilsService } from 'libs/es/util/src/lib/utils-service';
import { SharedLoadingScreenModule } from 'libs/shared/loading-screen/src/lib/shared-loading-screen.module';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import {
  MeasureUnit,
  keyCodes,
  emptyString,
  noProductLinesMessage,
  noResults,
  noDataToDisplay
} from '@contentselectorworkspacenew/es/util';
import { Property } from 'libs/shared/data-access-msds/src/lib/models/property';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';

import { PropertiesTableComponentMocks } from './properties-tabel.component.mocks';
import { Component } from '@angular/core';

@Component({
  selector: 'app-child',
  template: ''
})
export class ChildStubComponent {}

describe('PropertiesTableComponent', () => {
  let component: PropertiesTableComponent;
  let fixture: ComponentFixture<PropertiesTableComponent>;
  let translate: TranslateService;
  let errorService: ErrorHandlerService;

  const mockGetManufacturersAndProductLines = jasmine.createSpyObj(
    'DataAccessMsdsService',
    ['getManufacturersAndProductLines']
  );

  mockGetManufacturersAndProductLines.getManufacturersAndProductLines.and.returnValue(
    of([])
  );

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslateModule.forRoot(),
        // DxListModule,
        // DxTextBoxModule,
        // DxTooltipModule,
        SharedDevextremeTestDoublesModule,
        SharedLoadingScreenModule,
        HttpClientTestingModule
      ],
      declarations: [PropertiesTableComponent],
      providers: [
        { provide: Store, useValue: PropertiesTableComponentMocks.storeMock },
        {
          provide: 'msdsApiUrl',
          useValue: ''
        },
        UtilsService,
        ErrorHandlerService
      ]
    }).compileComponents();

    jasmine.clock().uninstall();
    jasmine.clock().install();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PropertiesTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.properties = PropertiesTableComponentMocks.propertiesMock;
    translate = TestBed.get(TranslateService);
    errorService = TestBed.get(ErrorHandlerService);
  });

  afterEach(() => {
    jasmine.clock().uninstall();
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  using
    .cases(
      ['test', 1, 0, true],
      ['test', 0, 1, false],
      [null, 0, 0, true],
      [null, 0, 0, false]
    )
    .it(
      'check if there is content or not',
      (
        selectedProductLineId,
        nrOfCallsForNoDataError,
        nrOfCallsForNoDisplayDataWarning,
        noDataContent
      ) => {
        const state = {
          selectablePropertiesContent: null,
          selectablePropertiesHeader: null,
          components: [],
          showSelectablePropertiesLoading: false,
          noContent: noDataContent
        };

        spyOn(
          (component as any).storeSelectableProperties,
          'pipe'
        ).and.returnValue(of(state));
        spyOn(component as any, 'resetDataAndTrimbleId').and.callFake(() => {});
        component.selectedProductLineId = selectedProductLineId;
        const spyWarning = spyOn(errorService, 'noDataError');
        const spyNoWarning = spyOn(errorService, 'noDisplayDataWarning');

        component.ngOnInit();

        expect(spyWarning).toHaveBeenCalledTimes(nrOfCallsForNoDataError);
        expect(spyNoWarning).toHaveBeenCalledTimes(
          nrOfCallsForNoDisplayDataWarning
        );
      }
    );

  using
    .cases([undefined, 0], [1, 1])
    .it(
      'test select/deselect event',
      (trySelectTimeout, expectedClearTimeoutCalledTimes) => {
        spyOn(component as any, 'selectDeselectElement');
        component.trySelectTimeout = trySelectTimeout;
        const event = {
          itemData: PropertiesTableComponentMocks.itemMock
        };
        const prop: Property = { propertyName: 'Type' };
        const propertyIndex = 1;
        spyOn(window, 'clearTimeout');

        (component as any).selectDeselectEvent(event, prop, propertyIndex);

        expect((component as any).selectDeselectElement).toHaveBeenCalledWith(
          event.itemData,
          prop.propertyName,
          propertyIndex
        );
        expect(window.clearTimeout).toHaveBeenCalledTimes(
          expectedClearTimeoutCalledTimes
        );
      }
    );

  it('test reset data and Trimble id', () => {
    spyOn((component as any).storeTrimbleId, 'dispatch');
    component.resetDataAndTrimbleId();

    expect(component.selectedItems).toEqual([]);
    expect(component.selectedProperties).toEqual([]);
    expect(component.unselectedProperties).toEqual([]);
    component.properties.forEach(prop => {
      expect(component.searchValuesMap[prop.propertyName]).toEqual('');
    });
  });

  using
    .cases(
      [PropertiesTableComponentMocks.selectableProps, 'Type', false],
      [PropertiesTableComponentMocks.selectableProps, 'Diameter', true]
    )
    .it(
      'test if no productline is selected',
      (selectableProps, propName, expectedResult) => {
        component.selectableProperties = selectableProps;
        spyOn(component, 'noPropertiesContent').and.callThrough();
        const result = component.noPropertiesContent(propName);
        expect(component.noPropertiesContent).toHaveBeenCalled();
        expect(result).toEqual(expectedResult);
      }
    );

  using
    .cases(
      [{ event: { value: 'FlexPipe' } }, false],
      [{ event: { keyCode: keyCodes.BackSpace } }, true],
      [{ event: { keyCode: keyCodes.Delete } }, true]
    )
    .it('test TextBox value changed event', (event, expectedIsDeselection) => {
      component.isDeselection = true;
      const prop = 'Type';

      component.onTxtBoxChange(event, prop);

      expect(component.isDeselection).toEqual(expectedIsDeselection);
    });

  using
    .cases(
      [true, false, false, emptyString],
      [false, false, false, noProductLinesMessage],
      [false, true, true, noResults],
      [false, true, false, noDataToDisplay]
    )
    .it(
      'set placeholder',
      (
        showLoadingScreenOnSelectableProperties,
        selectedProductLineId,
        dataExist,
        expectedResult
      ) => {
        component.showLoadingScreenOnSelectableProperties = showLoadingScreenOnSelectableProperties;
        component.selectedProductLineId = selectedProductLineId;
        component.dataExist = dataExist;
        spyOn(component, 'setPlaceholder').and.callThrough();

        const result = component.setPlaceholder();

        expect(component.setPlaceholder).toHaveBeenCalled();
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
        items: listItems
      });
      spyOn(component as any, 'hasOneItemLeft').and.callThrough();

      const result = (component as any).hasOneItemLeft(index);

      expect(result).toEqual(expectedResult);
    });

  // using
  //   .cases([0, 'dxListMock_1'], [3, undefined])
  it('test if we get list components', () => {
    component.dxListComponents.reset([
      TestBed.createComponent(DxListComponent)
        .componentInstance as DxListComponent,
      TestBed.createComponent(DxListComponent)
        .componentInstance as DxListComponent
    ]);
    spyOn(component.dxListComponents, 'toArray').and.returnValue([
      TestBed.createComponent(DxListComponent)
        .componentInstance as DxListComponent,
      TestBed.createComponent(DxListComponent)
        .componentInstance as DxListComponent
    ]);
    const result = (component as any).getListComponent(0);

    expect(result).toBeDefined();
  });

  it('test if we get list components', () => {
    component.dxListComponents.reset([
      TestBed.createComponent(DxListComponent)
        .componentInstance as DxListComponent,
      TestBed.createComponent(DxListComponent)
        .componentInstance as DxListComponent
    ]);
    spyOn(component.dxListComponents, 'toArray').and.returnValue([
      TestBed.createComponent(DxListComponent)
        .componentInstance as DxListComponent,
      TestBed.createComponent(DxListComponent)
        .componentInstance as DxListComponent
    ]);
    const result = (component as any).getListComponent(3);

    expect(result).toBeUndefined();
  });

  using.cases([0], [1], [2]).it('test on enter press', itemsLeft => {
    component.isDeselection = true;
    spyOn(component as any, 'hasOneItemLeft').and.returnValue(itemsLeft === 1);
    const elementMock = document.createElement('input');
    elementMock.focus();
    spyOn(document.activeElement as HTMLElement, 'blur');

    component.onEnterPress(0);

    expect((document.activeElement as HTMLElement).blur).toHaveBeenCalledTimes(
      itemsLeft === 1 ? 1 : 0
    );
    expect(component.isDeselection).toEqual(itemsLeft !== 1);
  });

  it('test if selection is removed empty event', () => {
    spyOn(component as any, 'selectDeselectElement');
    spyOn(component as any, 'passFocus');
    const propName = 'Type';
    const event = {};

    component.onRemove(event, propName, 0);

    expect(component.searchValuesMap[propName]).toBe(undefined);
    expect(component.passFocus).toHaveBeenCalledTimes(0);
  });

  using
    .cases(
      [PropertiesTableComponentMocks.keyUpEvent],
      [PropertiesTableComponentMocks.keyDownEvent]
    )
    .it('test if selection is removed', event => {
      spyOn(component as any, 'selectDeselectElement');
      spyOn(component as any, 'passFocus');
      (component as any).selectedItems =
        PropertiesTableComponentMocks.selectedItemInList;
      const propName = 'Type';

      component.onRemove(event, propName, 0);

      expect((component as any).selectDeselectElement).toHaveBeenCalledWith(
        component.selectedItems.find(
          selectedItem => selectedItem.property === propName
        ).selectedValue,
        propName,
        0
      );
      expect(component.searchValuesMap[propName]).toEqual(event.value);
      expect(component.passFocus).toHaveBeenCalledTimes(
        event.event.type === 'keyup' ? 1 : 0
      );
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

      expect(event.element.nextElementSibling.focus).toHaveBeenCalledTimes(
        expectedResult
      );
    });

  using
    .cases(
      [{ items: { length: 0 }, noDataText: 'No results' }, true],
      [{ items: { length: 1 }, noDataText: 'No results' }, false],
      [{ items: { length: 0 }, noDataText: 'No productline selected' }, false],
      [undefined, false]
    )
    .it('test if no results are displayed', (listComponent, expectedResult) => {
      spyOn(component as any, 'getListComponent').and.returnValue(
        listComponent
      );
      spyOn(component, 'noResultsDisplayed').and.callThrough();
      spyOn((component as any).translate, 'instant').and.returnValue(
        'No results'
      );

      const result = component.noResultsDisplayed(0);

      expect(result).toEqual(expectedResult);
    });

  using
    .cases(
      [true, undefined, 1, undefined, undefined, 0, undefined],
      [false, undefined, 0, undefined, undefined, 0, undefined],
      [
        true,
        { selectedItems: [{ test: 'test' }] },
        1,
        undefined,
        undefined,
        0,
        undefined
      ],
      [
        true,
        { selectedItems: [{ test: 'test' }] },
        1,
        {
          item(index: number) {
            return 1;
          }
        },
        {
          getElementsByClassName(name: string) {
            return name;
          }
        },
        0,
        undefined
      ],
      [
        true,
        { selectedItems: [{ test: 'test' }] },
        1,
        {
          item(index: number) {
            return 1;
          }
        },
        {
          getElementsByClassName(name: string) {}
        },
        1,
        document.createElement('div')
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
        spyOn(component as any, 'getListComponent').and.returnValue(
          itemsFromAprop
        );

        spyOn(document, 'getElementById').and.returnValue(elementReturned);

        if (elementReturned) {
          spyOn(elementReturned, 'getElementsByClassName').and.returnValue(
            elementsReturned
          );
        }

        if (elementsReturned) {
          spyOn(elementsReturned, 'item').and.returnValue(element);
          if (element) {
            spyOn(element.classList, 'remove').and.callFake(() => {});
          }
        }

        component.visualDeselect(0);

        expect((component as any).getListComponent).toHaveBeenCalledTimes(
          getListComponentCalledTimes
        );
        if (elementsReturned && element) {
          expect(element.classList.remove).toHaveBeenCalledTimes(
            removeClassCalledTimes
          );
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
        const propertyName = 'Type';
        const propertyIndex = 0;

        spyOn(component as any, 'clearPreviousFilters');
        spyOn(component as any, 'updateSelection');
        spyOn(component as any, 'filterUnselectedColumns');
        spyOn(component as any, 'filterSelectedColumns');
        spyOn(component as any, 'makeSoftSelection');

        (component as any).selectDeselectElement(
          selectedItem,
          propertyName,
          propertyIndex
        );

        expect((component as any).clearPreviousFilters).toHaveBeenCalledTimes(
          methodsCalledTimes
        );
        expect((component as any).updateSelection).toHaveBeenCalledTimes(
          methodsCalledTimes
        );
        expect(
          (component as any).filterUnselectedColumns
        ).toHaveBeenCalledTimes(methodsCalledTimes);
        expect((component as any).filterSelectedColumns).toHaveBeenCalledTimes(
          methodsCalledTimes
        );
        expect((component as any).makeSoftSelection).toHaveBeenCalledTimes(
          methodsCalledTimes
        );
        if (selectedItemExpectedValue) {
          expect((component as any).selectedItem.selectedValue.value).toBe(
            selectedItemExpectedValue
          );
        }
        if (selectedItemExpectedPropertyName) {
          expect((component as any).selectedItem.property).toBe(
            selectedItemExpectedPropertyName
          );
        }
        if (expectedSearchValuesMap[propertyName]) {
          expect(component.searchValuesMap[propertyName]).toBe(
            expectedSearchValuesMap
          );
        }
      }
    );

  it('test clear Previous Filters', () => {
    component.properties = [
      { propertyName: 'Type' },
      { propertyName: 'Diameter' }
    ];
    component.selectableProperties =
      PropertiesTableComponentMocks.selectableProperties;

    (component as any).clearPreviousFilters();

    expect(
      component.selectableProperties[component.properties[0].propertyName][0]
        .disabled
    ).toBe(false);
    expect(
      component.selectableProperties[component.properties[0].propertyName][0]
        .softSelected
    ).toBe(false);
    expect(
      component.selectableProperties[component.properties[0].propertyName][1]
        .disabled
    ).toBe(false);
    expect(
      component.selectableProperties[component.properties[0].propertyName][1]
        .softSelected
    ).toBe(false);
    expect(
      component.selectableProperties[component.properties[1].propertyName][0]
        .disabled
    ).toBe(false);
    expect(
      component.selectableProperties[component.properties[1].propertyName][0]
        .softSelected
    ).toBe(false);
    expect(
      component.selectableProperties[component.properties[1].propertyName][1]
        .disabled
    ).toBe(false);
    expect(
      component.selectableProperties[component.properties[1].propertyName][1]
        .softSelected
    ).toBe(false);
  });

  using
    .cases(
      [
        PropertiesTableComponentMocks.selectedDiameter16Item,
        PropertiesTableComponentMocks.selectedDiameter12Item,
        false,
        ['Diameter1'],
        ['Type', 'Diameter2']
      ],
      [
        PropertiesTableComponentMocks.selectedItems,
        PropertiesTableComponentMocks.selectedTypeItem,
        true,
        ['Type'],
        ['Diameter1', 'Diameter2']
      ],
      [
        PropertiesTableComponentMocks.selectedTypeItem,
        PropertiesTableComponentMocks.selectedItems,
        false,
        ['Type', 'Diameter1'],
        ['Diameter2']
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
        component.properties = [
          { propertyName: 'Type' },
          { propertyName: 'Diameter1' },
          { propertyName: 'Diameter2' }
        ];
        component.selectedItem = {
          selectedValue: {
            value: '12',
            displayValue: '12',
            disabled: false,
            softSelected: false,
            measureUnit: MeasureUnit.DN
          },
          property: 'Diameter1'
        };

        (component as any).updateSelection();

        expect(selectedItems).toEqual(expectedSelectedItems);
        expect(component.isDeselection).toBe(expectedIsDeselection);
        expect(component.selectedProperties).toEqual(
          expectedSelectedProperties
        );
        expect(component.unselectedProperties).toEqual(
          expectedUnselectedproperties
        );
      }
    );

  using
    .cases(
      [
        [],
        PropertiesTableComponentMocks.selectablePropertiesWithOneDisabledTypeItem,
        'testTrimbleId'
      ],
      [
        ['Type'],
        PropertiesTableComponentMocks.selectablePropertiesWithOneEnabledTypeItem,
        'testTrimbleId'
      ],
      [
        ['Diameter1', 'Diameter2'],
        PropertiesTableComponentMocks.selectablePropertiesWithOneDisabledTypeItem,
        ''
      ],
      [
        ['Diameter1', 'Diameter2'],
        PropertiesTableComponentMocks.invalidTypeSelectableProp,
        ''
      ]
    )
    .it(
      'test makeSoftSelection',
      (unselectedProperties, selectableProperties, expectedFoundTrimbleId) => {
        component.unselectedProperties = unselectedProperties;
        component.selectableProperties = selectableProperties;
        spyOn(
          component as any,
          'findTrimbleIdBasedOnProperties'
        ).and.returnValue('testTrimbleId');
        spyOn((component as any).storeTrimbleId, 'dispatch');

        (component as any).makeSoftSelection();

        expect((component as any).storeTrimbleId.dispatch).toHaveBeenCalledWith(
          fromESActions.foundTrimbleId({ trimbleId: expectedFoundTrimbleId })
        );
      }
    );

  using
    .cases(
      [
        PropertiesTableComponentMocks.softSelectedItem,
        PropertiesTableComponentMocks.selectedDiameterItem,
        PropertiesTableComponentMocks.componentsQueryResultWithCorrectTrimbleId,
        '46365c0c-9c48-49c4-a3d2-6db6165399a9'
      ],
      [
        PropertiesTableComponentMocks.softSelectedItem,
        PropertiesTableComponentMocks.selectedDiameterItem,
        PropertiesTableComponentMocks.componentsQueryResultWithoutTrimbleId,
        ''
      ]
    )
    .it(
      'test findTrimbleIdBasedOnProperties',
      (softSelectedItems, selectedItems, dataList, expectedFoundTrimbleId) => {
        component.dataLists = dataList;

        component.properties = [
          { propertyName: 'Type' },
          { propertyName: 'Diameter1Description' }
        ];
        component.selectedItems = selectedItems;

        const foundtrimbleIdResult = (component as any).findTrimbleIdBasedOnProperties(
          softSelectedItems
        );

        expect(foundtrimbleIdResult).toBe(expectedFoundTrimbleId);
      }
    );

  using
    .cases(
      [PropertiesTableComponentMocks.softSelectedItem, false],
      [PropertiesTableComponentMocks.softSelectedDiameterItem, true],
      [
        PropertiesTableComponentMocks.selectedItemWithInvalidSelectedValue,
        true
      ],
      [PropertiesTableComponentMocks.selectedItemWithInvalidDisplayValue, true],
      [[], true],
      [null, true]
    )
    .it(
      'testShouldSearchAppear',
      (selectedItems, expectedShouldSearchAppearResult) => {
        component.selectedItems = selectedItems;

        const shouldSearchAppearResult = component.shouldSearchAppear('Type');

        expect(shouldSearchAppearResult).toBe(expectedShouldSearchAppearResult);
      }
    );

  using
    .cases(
      [PropertiesTableComponentMocks.softSelectedItem, 'Cover'],
      [PropertiesTableComponentMocks.softSelectedDiameterItem, undefined],
      [
        PropertiesTableComponentMocks.selectedItemWithInvalidSelectedValue,
        undefined
      ],
      [
        PropertiesTableComponentMocks.selectedItemWithInvalidDisplayValue,
        undefined
      ],
      [[], undefined],
      [null, undefined]
    )
    .it(
      'test getSelectedValue',
      (selectedItems, expectedGetSelectedValueResult) => {
        component.selectedItems = selectedItems;

        const getSelectedValueResult = component.getSelectedValue('Type');

        expect(getSelectedValueResult).toBe(expectedGetSelectedValueResult);
      }
    );

  using
    .cases(
      [
        PropertiesTableComponentMocks.selectedItemsForFiltering,
        PropertiesTableComponentMocks.unselectedColumns,
        PropertiesTableComponentMocks.selectablePropertiesForFiltering,
        PropertiesTableComponentMocks.expectedSelectablePropertiesForFiltering,
        PropertiesTableComponentMocks.dataQueryResult1
      ],
      [[], [], {}, {}, []],
      [
        PropertiesTableComponentMocks.selectedItemsForFiltering,
        PropertiesTableComponentMocks.unselectedColumns,
        PropertiesTableComponentMocks.selectablePropertiesForFiltering,
        PropertiesTableComponentMocks.expectedSelectablePropertiesWithDisableElement,
        PropertiesTableComponentMocks.dataQueryResult2
      ]
    )
    .it(
      'test filterUnselectedColumns',
      (
        selectedItems,
        unselectedColumns,
        selectableProperties,
        expectedSelectableProperties,
        dataLists
      ) => {
        component.selectedItems = selectedItems;
        component.unselectedProperties = unselectedColumns;
        component.selectedProperties = [
          'Type',
          'Diameter2Description',
          'Diameter3Description'
        ];
        component.selectableProperties = selectableProperties;
        component.dataLists = dataLists;

        (component as any).filterUnselectedColumns();

        expect(component.selectableProperties).toEqual(
          expectedSelectableProperties
        );
      }
    );

  using
    .cases(
      [
        PropertiesTableComponentMocks.selectedItemsForFiltering,
        PropertiesTableComponentMocks.selectedColumns,
        PropertiesTableComponentMocks.expectedSelectablePropertiesForFiltering,
        PropertiesTableComponentMocks.selectablePropsForFilterColumns,
        PropertiesTableComponentMocks.dataQueryResult1
      ],
      [[], [], {}, {}, []],
      [
        PropertiesTableComponentMocks.selectedItemsForFiltering,
        PropertiesTableComponentMocks.selectedColumns,
        PropertiesTableComponentMocks.expectedSelectablePropertiesForFiltering,
        PropertiesTableComponentMocks.selectablePropsForFilterColumns2,
        PropertiesTableComponentMocks.dataQueryResult3
      ]
    )
    .it(
      'test filterSelectedColumns',
      (
        selectedItems,
        selectedColumns,
        selectableProperties,
        expectedSelectableProperties,
        dataLists
      ) => {
        component.selectedItems = selectedItems;
        component.selectedProperties = selectedColumns;
        component.selectableProperties = selectableProperties;
        component.dataLists = dataLists;

        (component as any).filterSelectedColumns();

        expect(component.selectableProperties).toEqual(
          expectedSelectableProperties
        );
      }
    );

  it('test if focus is passes', () => {
    spyOn(component, 'passFocus').and.callThrough();
    spyOn(PropertiesTableComponentMocks.divMock, 'focus');
    spyOn(document, 'getElementById').and.returnValue({
      getElementsByClassName: className => {
        return PropertiesTableComponentMocks.collectionMock;
      }
    } as HTMLElement);

    component.passFocus(0);
    jasmine.clock().tick(50);
    expect(PropertiesTableComponentMocks.divMock.focus).toHaveBeenCalledTimes(
      1
    );
  });

  using
    .cases(
      [true, PropertiesTableComponentMocks.selectableItem, 0],
      [false, PropertiesTableComponentMocks.selectableItems, 0],
      [false, PropertiesTableComponentMocks.selectableItem, 1]
    )
    .it(
      'test try selection on textbox',
      (isDeselection, selectionItems, expectedCallTimes) => {
        spyOn(component as any, 'hasOneItemLeft').and.returnValue(
          selectionItems.length === 1
        );
        spyOn(component as any, 'getAvailableItems').and.returnValue(
          selectionItems
        );
        spyOn(component as any, 'selectDeselectElement');
        spyOn(component as any, 'getListComponent').and.returnValue({
          selectedItems: []
        });
        component.isDeselection = isDeselection;
        const index = 0;
        const propertyName = 'Diameter';

        component.trySelectOnTextBox(propertyName, index);
        jasmine.clock().tick(200);

        expect((component as any).selectDeselectElement).toHaveBeenCalledTimes(
          expectedCallTimes
        );
      }
    );
});
