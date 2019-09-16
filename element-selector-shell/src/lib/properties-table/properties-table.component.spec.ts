/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  async,
  ComponentFixture,
  TestBed,
  fakeAsync
} from '@angular/core/testing';
import { PropertiesTableComponent } from './properties-table.component';
import { of, Subscription } from 'rxjs';
import * as fromESActions from '../+state/es-shell.actions';
import { Store } from '@ngrx/store';
import { TranslateModule } from '@ngx-translate/core';
import {
  DxListModule,
  DxTextBoxModule,
  DxTooltipModule,
  DxListComponent
} from 'devextreme-angular';
import { using } from 'jasmine-test-cases';
import { TranslateService } from '@ngx-translate/core';
import { UtilsService } from 'libs/es/util/src/lib/utils-service';
import { SharedLoadingScreenModule } from 'libs/shared/loading-screen/src/lib/shared-loading-screen.module';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import {
  MeasureUnit,
  SelectableItem,
  keyCodes
} from '@contentselectorworkspacenew/es/util';
import { Property } from 'libs/shared/data-access-msds/src/lib/models/property';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';

describe('PropertiesTableComponent', () => {
  let component: PropertiesTableComponent;
  let fixture: ComponentFixture<PropertiesTableComponent>;
  let translate: TranslateService;
  let spyUse: jasmine.Spy;

  const propertiesMock: Property[] = [
    { propertyName: 'Type' },
    { propertyName: 'Diameter1' },
    { propertyName: 'Diameter2' }
  ];

  const itemMock: SelectableItem = {
    displayValue: 'DN 10',
    value: 'DN10',
    measureUnit: MeasureUnit.DN,
    disabled: false,
    softSelected: false
  };

  const emptyString = '';
  const noProductLineSelectedMessage = 'No product line selected';
  const noResultMessage = 'No results';
  const noDataToDisplayMesssage = 'No data to display';

  const mockGetManufacturersAndProductLines = jasmine.createSpyObj(
    'DataAccessMsdsService',
    ['getManufacturersAndProductLines']
  );
  mockGetManufacturersAndProductLines.getManufacturersAndProductLines.and.returnValue(
    of([])
  );

  const storeMock = {
    pipe() {
      return of({
        selectablePropertiesHeader: [],
        selectablePropertiesContent: [],
        components: []
      });
    },
    dispatch() {}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslateModule.forRoot(),
        DxListModule,
        DxTextBoxModule,
        DxTooltipModule,
        SharedLoadingScreenModule,
        HttpClientTestingModule
      ],
      declarations: [PropertiesTableComponent],
      providers: [
        { provide: Store, useValue: storeMock },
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
    component.properties = propertiesMock;
    translate = TestBed.get(TranslateService);
    spyUse = spyOn(translate, 'use').and.callThrough();
  });

  afterEach(() => {
    jasmine.clock().uninstall();
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  using
    .cases([undefined, 0], [1, 1])
    .it(
      'test select/deselect event',
      (trySelectTimeout, expectedClearTimeoutCalledTimes) => {
        spyOn(component as any, 'selectDeselectElement');
        component.trySelectTimeout = trySelectTimeout;
        const event = {
          itemData: itemMock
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

  // it('test reset data and Trimble id', () => {
  //   spyOn((component as any).storeTrimbleId, 'dispatch');
  //   component.resetDataAndTrimbleId();

  //   expect(component.selectedItems).toEqual([]);
  //   expect(component.selectedProperties).toEqual([]);
  //   expect(component.unselectedProperties).toEqual([]);
  //   component.properties.forEach(prop => {
  //     expect(component.searchValuesMap[prop.propertyName]).toEqual('');
  //   });
  // });

  // using
  //   .cases(
  //     [{ ['Type']: ['TypeTest1', 'TypeTest2'] }, 'Type', false],
  //     [{ ['Type']: ['TypeTest1', 'TypeTest2'] }, 'Diameter', true]
  //   )
  //   .it(
  //     'test if no productline is selected',
  //     (selectableProps, propName, expectedResult) => {
  //       component.selectableProperties = selectableProps;
  //       spyOn(component, 'noPropertiesContent').and.callThrough();
  //       const result = component.noPropertiesContent(propName);
  //       expect(component.noPropertiesContent).toHaveBeenCalled();
  //       expect(result).toEqual(expectedResult);
  //     }
  //   );

  // using
  //   .cases(
  //     [{ event: { value: 'FlexPipe' } }, false],
  //     [{ event: { keyCode: keyCodes.BackSpace } }, true],
  //     [{ event: { keyCode: keyCodes.Delete } }, true]
  //   )
  //   .it('test TextBox value changed event', (event, expectedIsDeselection) => {
  //     component.isDeselection = true;
  //     const prop = 'Type';

  //     component.onTxtBoxChange(event, prop);

  //     expect(component.isDeselection).toEqual(expectedIsDeselection);
  //   });

  // using
  //   .cases(
  //     [true, false, false, emptyString],
  //     [false, false, false, noProductLineSelectedMessage],
  //     [false, true, true, noResultMessage],
  //     [false, true, false, noDataToDisplayMesssage]
  //   )
  // .it('set placeholder' , (showLoadingScreenOnSelectableProperties, selectedProductLineId, dataExist, expectedResult) => {

  //   component.showLoadingScreenOnSelectableProperties = showLoadingScreenOnSelectableProperties;
  //   component.selectedProductLineId = selectedProductLineId;
  //   component.dataExist = dataExist;
  //   spyOn(component, 'setPlaceholder').and.callThrough();

  //   const result = component.setPlaceholder();

  //   expect(component.setPlaceholder).toHaveBeenCalled();
  //   expect(result).toEqual(expectedResult);
  // });

  // //   using
  // //     .cases(
  // //       [
  // //         1,
  // //         [{ displayValue: 'DN 10', value: 'DN10', measureUnit: MeasureUnit.DN }]
  // //       ],
  // //       [
  // //         0,
  // //         [
  // //           { displayValue: 'DN 10', value: 'DN10', measureUnit: MeasureUnit.DN },
  // //           { displayValue: 'DN 11', value: 'DN11', measureUnit: MeasureUnit.DN }
  // //         ]
  // //       ],
  // //       [
  // //         1,
  // //         [
  // //           { displayValue: 'DN 10', value: 'DN10', measureUnit: MeasureUnit.DN },
  // //           { displayValue: 'DN 11', value: 'DN11', measureUnit: MeasureUnit.DN }
  // //         ]
  // //       ]
  // //     )
  // // .it('test try to select on TextBox', (expectedCallTimes, listItems) => {
  // //   component.isDeselection = !expectedCallTimes;
  // //   spyOn(component, 'trySelectOnTextBox').and.callThrough();
  // //   spyOn(component as any, 'hasOneItemLeft').and.returnValue(
  // //     listItems.length === 1
  // //   );
  // //   spyOn(component as any, 'getListComponent').and.returnValue({
  // //     selectedItems: undefined,
  // //     items: listItems
  // //   });
  // //   const index = 0;
  // //   const propertyName = 'Diameter';
  // //   component.isDeselection = false;

  // //   component.trySelectOnTextBox(propertyName, index);
  // //   jasmine.clock().tick(200);

  // //   expect((component as any).getListComponent).toHaveBeenCalledTimes(
  // //     expectedCallTimes
  // //   );
  // //   expect((component as any).hasOneItemLeft).toHaveBeenCalledTimes(
  // //     expectedCallTimes
  // //   );
  // // });

  // using
  //   .cases(
  //     [
  //       [
  //         {
  //           displayValue: 'DN 10',
  //           value: 'DN10',
  //           measureUnit: MeasureUnit.DN
  //         },
  //         {
  //           displayValue: 'DN 11',
  //           value: 'DN11',
  //           measureUnit: MeasureUnit.DN
  //         }
  //       ],
  //       false
  //     ],
  //     [
  //       [
  //         {
  //           displayValue: 'DN 11',
  //           value: 'DN11',
  //           measureUnit: MeasureUnit.DN
  //         }
  //       ],
  //       true
  //     ],
  //     [undefined, false]
  //   )
  //   .it('test if list has one item left', (listItems, expectedResult) => {
  //     const index = 0;
  //     spyOn(component as any, 'getListComponent').and.returnValue({
  //       selectedItems: undefined,
  //       items: listItems
  //     });
  //     spyOn(component as any, 'hasOneItemLeft').and.callThrough();

  //     const result = (component as any).hasOneItemLeft(index);

  //     expect(result).toEqual(expectedResult);
  //   });

  // // using
  // //   .cases([0, 'dxListMock_1'], [3, undefined])
  // it('test if we get list components', () => {
  //   component.dxListComponents.reset([
  //     TestBed.createComponent(DxListComponent)
  //       .componentInstance as DxListComponent,
  //     TestBed.createComponent(DxListComponent)
  //       .componentInstance as DxListComponent
  //   ]);
  //   spyOn(component.dxListComponents, 'toArray').and.returnValue([
  //     TestBed.createComponent(DxListComponent)
  //       .componentInstance as DxListComponent,
  //     TestBed.createComponent(DxListComponent)
  //       .componentInstance as DxListComponent
  //   ]);
  //   const result = (component as any).getListComponent(0);

  //   expect(result).toBeDefined();
  // });

  // it('test if we get list components', () => {
  //   component.dxListComponents.reset([
  //     TestBed.createComponent(DxListComponent)
  //       .componentInstance as DxListComponent,
  //     TestBed.createComponent(DxListComponent)
  //       .componentInstance as DxListComponent
  //   ]);
  //   spyOn(component.dxListComponents, 'toArray').and.returnValue([
  //     TestBed.createComponent(DxListComponent)
  //       .componentInstance as DxListComponent,
  //     TestBed.createComponent(DxListComponent)
  //       .componentInstance as DxListComponent
  //   ]);
  //   const result = (component as any).getListComponent(3);

  //   expect(result).toBeUndefined();
  // });

  // using.cases([0], [1], [2]).it('test on enter press', itemsLeft => {
  //   component.isDeselection = true;
  //   spyOn(component as any, 'hasOneItemLeft').and.returnValue(itemsLeft === 1);
  //   const elementMock = document.createElement('input');
  //   elementMock.focus();
  //   spyOn(document.activeElement as HTMLElement, 'blur');

  //   component.onEnterPress(0);

  //   expect((document.activeElement as HTMLElement).blur).toHaveBeenCalledTimes(
  //     itemsLeft === 1 ? 1 : 0
  //   );
  //   expect(component.isDeselection).toEqual(itemsLeft !== 1);
  // });

  // it('test if selection is removed empty event', () => {
  //   spyOn(component as any, 'selectDeselectElement');
  //   spyOn(component as any, 'passFocus');
  //   const propName = 'Type';
  //   const event = {};

  //   component.onRemove(event, propName, 0);

  //   expect(component.searchValuesMap[propName]).toBe(undefined);
  //   expect(component.passFocus).toHaveBeenCalledTimes(0);
  // });

  // using
  //   .cases(
  //     [{ event: { type: 'keyup' }, value: 'Flex Pipe' }],
  //     [{ event: { type: 'keydown' }, value: 'Flex Pipe' }]
  //   )
  //   .it('test if selection is removed', event => {
  //     spyOn(component as any, 'selectDeselectElement');
  //     spyOn(component as any, 'passFocus');
  //     (component as any).selectedItems = [
  //       {
  //         property: 'Type',
  //         selectedValue: {
  //           value: 'Flex Pipe',
  //           searchValue: 'Flex Pipe',
  //           disabled: false,
  //           softSelected: false,
  //           measureUnit: MeasureUnit.none
  //         }
  //       }
  //     ];
  //     const propName = 'Type';

  //     component.onRemove(event, propName, 0);

  //     expect((component as any).selectDeselectElement).toHaveBeenCalledWith(
  //       component.selectedItems.find(
  //         selectedItem => selectedItem.property === propName
  //       ).selectedValue,
  //       propName,
  //       0
  //     );
  //     expect(component.searchValuesMap[propName]).toEqual(event.value);
  //     expect(component.passFocus).toHaveBeenCalledTimes(
  //       event.event.type === 'keyup' ? 1 : 0
  //     );
  //   });

  // using
  //   .cases(
  //     [
  //       {
  //         event: { keyCode: 38 },
  //         element: { nextElementSibling: { focus: () => {} } }
  //       },
  //       1
  //     ],
  //     [
  //       {
  //         event: { keyCode: 40 },
  //         element: { nextElementSibling: { focus: () => {} } }
  //       },
  //       1
  //     ],
  //     [
  //       {
  //         event: { keyCode: undefined },
  //         element: { nextElementSibling: { focus: () => {} } }
  //       },
  //       0
  //     ]
  //   )
  //   .it('test key down event handler', (event, expectedResult) => {
  //     spyOn(event.element.nextElementSibling, 'focus');

  //     component.keyDownEvent(event);

  //     expect(event.element.nextElementSibling.focus).toHaveBeenCalledTimes(
  //       expectedResult
  //     );
  //   });

  // using
  //   .cases(
  //     [{ items: { length: 0 }, noDataText: 'No results' }, true],
  //     [{ items: { length: 1 }, noDataText: 'No results' }, false],
  //     [{ items: { length: 0 }, noDataText: 'No productline selected' }, false],
  //     [undefined, false]
  //   )
  //   .it('test if no results are displayed', (listComponent, expectedResult) => {
  //     spyOn(component as any, 'getListComponent').and.returnValue(
  //       listComponent
  //     );
  //     spyOn(component, 'noResultsDisplayed').and.callThrough();

  //     const result = component.noResultsDisplayed(0);

  //     expect(result).toEqual(expectedResult);
  //   });

  // using
  //   .cases(
  //     [true, undefined, 1, undefined, 0, undefined],
  //     [false, undefined, 0, undefined, 0, undefined],
  //     [true, { selectedItems: [{ test: 'test' }] }, 1, undefined, 0, undefined],
  //     [
  //       true,
  //       { selectedItems: [{ test: 'test' }] },
  //       1,
  //       {
  //         item(index: number) {
  //           return index;
  //         }
  //       },
  //       0,
  //       undefined
  //     ],
  //     [
  //       true,
  //       { selectedItems: [{ test: 'test' }] },
  //       1,
  //       {
  //         item(index: number) {
  //           return index;
  //         }
  //       },
  //       1,
  //       document.createElement('div')
  //     ]
  //   )
  //   .it(
  //     'test Visual Deselect',
  //     (
  //       isDeselection,
  //       itemsFromAprop,
  //       getListComponentCalledTimes,
  //       elementsReturned: HTMLCollectionOf<Element>,
  //       removeClassCalledTimes,
  //       element
  //     ) => {
  //       component.isDeselection = isDeselection;
  //       spyOn(component as any, 'getListComponent').and.returnValue(
  //         itemsFromAprop
  //       );

  //       spyOn(document, 'getElementsByClassName').and.returnValue(
  //         elementsReturned
  //       );
  //       if (elementsReturned) {
  //         spyOn(elementsReturned, 'item').and.callFake(index => element);
  //         if (element) {
  //           spyOn(element.classList, 'remove').and.callFake(() => {});
  //         }
  //       }

  //       component.visualDeselect(0);

  //       expect((component as any).getListComponent).toHaveBeenCalledTimes(
  //         getListComponentCalledTimes
  //       );
  //       if (elementsReturned && element) {
  //         expect(
  //           elementsReturned.item(1).classList.remove
  //         ).toHaveBeenCalledTimes(removeClassCalledTimes);
  //       }
  //     }
  //   );

  // using
  //   .cases(
  //     [null, 0, undefined, undefined, {}],
  //     [{ value: undefined }, 0, undefined, undefined, {}],
  //     [{ value: '-' }, 0, undefined, undefined, {}],
  //     [
  //       {
  //         value: 'Test',
  //         searchValue: 'Test',
  //         measureUnit: MeasureUnit.none,
  //         disabled: false,
  //         softSelected: false
  //       },
  //       1,
  //       'Test',
  //       'Type',
  //       ''
  //     ]
  //   )
  //   .it(
  //     'test Select Deselect Element',
  //     (
  //       selectedItem,
  //       methodsCalledTimes,
  //       selectedItemExpectedValue,
  //       selectedItemExpectedPropertyName,
  //       expectedSearchValuesMap
  //     ) => {
  //       component.selectedItem = undefined;
  //       component.searchValuesMap = {};
  //       const propertyName = 'Type';
  //       const propertyIndex = 0;

  //       spyOn(component as any, 'clearPreviousFilters');
  //       spyOn(component as any, 'updateSelection');
  //       spyOn(component as any, 'filterUnselectedColumns');
  //       spyOn(component as any, 'filterSelectedColumns');
  //       spyOn(component as any, 'makeSoftSelection');

  //       (component as any).selectDeselectElement(
  //         selectedItem,
  //         propertyName,
  //         propertyIndex
  //       );

  //       expect((component as any).clearPreviousFilters).toHaveBeenCalledTimes(
  //         methodsCalledTimes
  //       );
  //       expect((component as any).updateSelection).toHaveBeenCalledTimes(
  //         methodsCalledTimes
  //       );
  //       expect(
  //         (component as any).filterUnselectedColumns
  //       ).toHaveBeenCalledTimes(methodsCalledTimes);
  //       expect((component as any).filterSelectedColumns).toHaveBeenCalledTimes(
  //         methodsCalledTimes
  //       );
  //       expect((component as any).makeSoftSelection).toHaveBeenCalledTimes(
  //         methodsCalledTimes
  //       );
  //       if (selectedItemExpectedValue) {
  //         expect((component as any).selectedItem.selectedValue.value).toBe(
  //           selectedItemExpectedValue
  //         );
  //       }
  //       if (selectedItemExpectedPropertyName) {
  //         expect((component as any).selectedItem.property).toBe(
  //           selectedItemExpectedPropertyName
  //         );
  //       }
  //       if (expectedSearchValuesMap[propertyName]) {
  //         console.log(expectedSearchValuesMap);
  //         expect(component.searchValuesMap[propertyName]).toBe(
  //           expectedSearchValuesMap
  //         );
  //       }
  //     }
  //   );

  // it('test clear Previous Filters', () => {
  //   component.properties = [
  //     { propertyName: 'Type' },
  //     { propertyName: 'Diameter' }
  //   ];
  //   component.selectableProperties = {
  //     Type: [
  //       {
  //         value: '12',
  //         displayValue: '12',
  //         measureUnit: MeasureUnit.none,
  //         disabled: true,
  //         softSelected: false
  //       },
  //       {
  //         value: '14',
  //         displayValue: '14',
  //         measureUnit: MeasureUnit.none,
  //         disabled: false,
  //         softSelected: true
  //       }
  //     ],
  //     Diameter: [
  //       {
  //         value: '12',
  //         displayValue: '12',
  //         measureUnit: MeasureUnit.none,
  //         disabled: false,
  //         softSelected: false
  //       },
  //       {
  //         value: '16',
  //         displayValue: '16',
  //         measureUnit: MeasureUnit.none,
  //         disabled: true,
  //         softSelected: false
  //       }
  //     ]
  //   };

  //   (component as any).clearPreviousFilters();

  //   expect(
  //     component.selectableProperties[component.properties[0].propertyName][0]
  //       .disabled
  //   ).toBe(false);
  //   expect(
  //     component.selectableProperties[component.properties[0].propertyName][0]
  //       .softSelected
  //   ).toBe(false);
  //   expect(
  //     component.selectableProperties[component.properties[0].propertyName][1]
  //       .disabled
  //   ).toBe(false);
  //   expect(
  //     component.selectableProperties[component.properties[0].propertyName][1]
  //       .softSelected
  //   ).toBe(false);
  //   expect(
  //     component.selectableProperties[component.properties[1].propertyName][0]
  //       .disabled
  //   ).toBe(false);
  //   expect(
  //     component.selectableProperties[component.properties[1].propertyName][0]
  //       .softSelected
  //   ).toBe(false);
  //   expect(
  //     component.selectableProperties[component.properties[1].propertyName][1]
  //       .disabled
  //   ).toBe(false);
  //   expect(
  //     component.selectableProperties[component.properties[1].propertyName][1]
  //       .softSelected
  //   ).toBe(false);
  // });

  // using
  //   .cases(
  //     [
  //       [
  //         {
  //           selectedValue: {
  //             value: '12',
  //             displayValue: '12',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.DN
  //           },
  //           property: 'Type'
  //         },
  //         {
  //           selectedValue: {
  //             value: '12',
  //             displayValue: '12',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.DN
  //           },
  //           property: 'Diameter1'
  //         }
  //       ],
  //       [
  //         {
  //           selectedValue: {
  //             value: '12',
  //             displayValue: '12',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.DN
  //           },
  //           property: 'Type'
  //         }
  //       ],
  //       true,
  //       ['Type'],
  //       ['Diameter1', 'Diameter2']
  //     ],
  //     [
  //       [
  //         {
  //           selectedValue: {
  //             value: '12',
  //             displayValue: '12',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.DN
  //           },
  //           property: 'Type'
  //         }
  //       ],
  //       [
  //         {
  //           selectedValue: {
  //             value: '12',
  //             displayValue: '12',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.DN
  //           },
  //           property: 'Type'
  //         },
  //         {
  //           selectedValue: {
  //             value: '12',
  //             displayValue: '12',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.DN
  //           },
  //           property: 'Diameter1'
  //         }
  //       ],
  //       false,
  //       ['Type', 'Diameter1'],
  //       ['Diameter2']
  //     ],
  //     [
  //       [
  //         {
  //           selectedValue: {
  //             value: '16',
  //             displayValue: '16',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.DN
  //           },
  //           property: 'Diameter1'
  //         }
  //       ],
  //       [
  //         {
  //           selectedValue: {
  //             value: '12',
  //             displayValue: '12',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.DN
  //           },
  //           property: 'Diameter1'
  //         }
  //       ],
  //       false,
  //       ['Diameter1'],
  //       ['Type', 'Diameter2']
  //     ]
  //   )
  //   .it(
  //     'test Update Selection',
  //     (
  //       selectedItems,
  //       expectedSelectedItems,
  //       expectedIsDeselection,
  //       expectedSelectedProperties,
  //       expectedUnselectedproperties
  //     ) => {
  //       component.selectedItems = selectedItems;
  //       component.properties = [
  //         { propertyName: 'Type' },
  //         { propertyName: 'Diameter1' },
  //         { propertyName: 'Diameter2' }
  //       ];
  //       component.selectedItem = {
  //         selectedValue: {
  //           value: '12',
  //           displayValue: '12',
  //           disabled: false,
  //           softSelected: false,
  //           measureUnit: MeasureUnit.DN
  //         },
  //         property: 'Diameter1'
  //       };

  //       (component as any).updateSelection();

  //       expect(selectedItems).toEqual(expectedSelectedItems);
  //       expect(component.isDeselection).toBe(expectedIsDeselection);
  //       expect(component.selectedProperties).toEqual(
  //         expectedSelectedProperties
  //       );
  //       expect(component.unselectedProperties).toEqual(
  //         expectedUnselectedproperties
  //       );
  //     }
  //   );

  // using
  //   .cases(
  //     [
  //       [],
  //       {
  //         ['Type']: [
  //           {
  //             displayValue: '12',
  //             value: '12',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '14',
  //             value: '14',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '14',
  //             value: '14',
  //             disabled: true,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '16',
  //             value: '16',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           }
  //         ],
  //         ['Diameter1']: [
  //           {
  //             displayValue: '12',
  //             value: '12',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '14',
  //             value: '14',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '14',
  //             value: '14',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '16',
  //             value: '16',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           }
  //         ],
  //         ['Diameter2']: [
  //           {
  //             displayValue: '12',
  //             value: '12',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '14',
  //             value: '14',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '14',
  //             value: '14',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '16',
  //             value: '16',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           }
  //         ]
  //       },
  //       'testTrimbleId'
  //     ],
  //     [
  //       ['Type'],
  //       {
  //         ['Type']: [
  //           {
  //             displayValue: '12',
  //             value: '12',
  //             disabled: true,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '14',
  //             value: '14',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '14',
  //             value: '14',
  //             disabled: true,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '16',
  //             value: '16',
  //             disabled: true,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           }
  //         ],
  //         ['Diameter1']: [
  //           {
  //             displayValue: '12',
  //             value: '12',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '14',
  //             value: '14',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '14',
  //             value: '14',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '16',
  //             value: '16',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           }
  //         ],
  //         ['Diameter2']: [
  //           {
  //             displayValue: '12',
  //             value: '12',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '14',
  //             value: '14',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '14',
  //             value: '14',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '16',
  //             value: '16',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           }
  //         ]
  //       },
  //       'testTrimbleId'
  //     ],
  //     [
  //       ['Diameter1', 'Diameter2'],
  //       {
  //         ['Type']: [
  //           {
  //             displayValue: '12',
  //             value: '12',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '14',
  //             value: '14',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '14',
  //             value: '14',
  //             disabled: true,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '16',
  //             value: '16',
  //             disabled: true,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           }
  //         ],
  //         ['Diameter1']: [
  //           {
  //             displayValue: '12',
  //             value: '12',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '14',
  //             value: '14',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '14',
  //             value: '14',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '16',
  //             value: '16',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           }
  //         ],
  //         ['Diameter2']: [
  //           {
  //             displayValue: '12',
  //             value: '12',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '14',
  //             value: '14',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '14',
  //             value: '14',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '16',
  //             value: '16',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           }
  //         ]
  //       },
  //       ''
  //     ],
  //     [
  //       ['Diameter1', 'Diameter2'],
  //       {
  //         ['Type']: [
  //           {
  //             displayValue: '-',
  //             value: '-',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           }
  //         ],
  //         ['Diameter1']: [
  //           {
  //             displayValue: '12',
  //             value: '12',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '14',
  //             value: '14',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '14',
  //             value: '14',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '16',
  //             value: '16',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           }
  //         ],
  //         ['Diameter2']: [
  //           {
  //             displayValue: '12',
  //             value: '12',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '14',
  //             value: '14',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '14',
  //             value: '14',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           },
  //           {
  //             displayValue: '16',
  //             value: '16',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           }
  //         ]
  //       },
  //       ''
  //     ]
  //   )
  //   .it(
  //     'test makeSoftSelection',
  //     (unselectedProperties, selectableProperties, expectedFoundTrimbleId) => {
  //       component.unselectedProperties = unselectedProperties;
  //       component.selectableProperties = selectableProperties;
  //       spyOn(
  //         component as any,
  //         'findTrimbleIdBasedOnProperties'
  //       ).and.returnValue('testTrimbleId');
  //       spyOn((component as any).storeTrimbleId, 'dispatch');

  //       (component as any).makeSoftSelection();

  //       expect((component as any).storeTrimbleId.dispatch).toHaveBeenCalledWith(
  //         fromESActions.foundTrimbleId({ trimbleId: expectedFoundTrimbleId })
  //       );
  //     }
  //   );

  // using
  //   .cases(
  //     [
  //       [
  //         {
  //           property: 'Type',
  //           selectedValue: {
  //             value: 'Cover',
  //             displayValue: 'Cover',
  //             disabled: false,
  //             softSelected: true,
  //             measureUnit: MeasureUnit.none
  //           }
  //         }
  //       ],
  //       [
  //         {
  //           property: 'Diameter1Description',
  //           selectedValue: {
  //             value: '89',
  //             displayValue: '89',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           }
  //         }
  //       ],
  //       [
  //         {
  //           id: 'cbc06150-3e39-43f2-b3bf-bb90dacf8f26',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-06T12:02:07Z',
  //                 lastModifiedTime: '2019-06-06T12:02:07Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cover 16',
  //                 manufacturer: 'ad53b956-e402-4287-88a6-fd3e39f28e9c',
  //                 productLine: 'aaff56db-106d-4449-9b97-4131d94db27c',
  //                 sheet: '2c7372f9-f058-4e82-8185-2d1db782bfd2',
  //                 usage: 'Piping',
  //                 category: 'ENDPIECE',
  //                 subcategory: 'ROUNDED'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularEndPieceCover',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-06T12:02:07Z',
  //                 lastModifiedTime: '2019-06-06T12:02:07Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Diameter1Description: '16',
  //                 Diameter1: 16,
  //                 Length2: 15,
  //                 Length3: 0,
  //                 ConnectionType1: 15,
  //                 Length1: 0,
  //                 ExternalLength1: 11,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'Unspecified',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'ROUNDED',
  //                 Type: 'Cover',
  //                 Language: 'EN-EN',
  //                 ProductSeries: '1M',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'cbc06150-3e39-43f2-b3bf-bb90dacf8f26_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/cbc06150-3e39-43f2-b3bf-bb90dacf8f26/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/cbc06150-3e39-43f2-b3bf-bb90dacf8f26/ModelGeometryTrimBim',
  //               etag: '1567432694'
  //             }
  //           }
  //         },
  //         {
  //           id: '46365c0c-9c48-49c4-a3d2-6db6165399a9',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-06T12:02:14Z',
  //                 lastModifiedTime: '2019-06-06T12:02:14Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cover 89',
  //                 manufacturer: 'ad53b956-e402-4287-88a6-fd3e39f28e9c',
  //                 productLine: 'aaff56db-106d-4449-9b97-4131d94db27c',
  //                 sheet: '2c7372f9-f058-4e82-8185-2d1db782bfd2',
  //                 usage: 'Piping',
  //                 category: 'ENDPIECE',
  //                 subcategory: 'ROUNDED'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularEndPieceCover',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-06T12:02:14Z',
  //                 lastModifiedTime: '2019-06-06T12:02:14Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Diameter1Description: '89',
  //                 Diameter1: 89,
  //                 Length2: 39,
  //                 Length3: 0,
  //                 ConnectionType1: 15,
  //                 Length1: 0,
  //                 ExternalLength1: 38,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'Unspecified',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'ROUNDED',
  //                 Type: 'Cover',
  //                 Language: 'EN-EN',
  //                 ProductSeries: '1M',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 '46365c0c-9c48-49c4-a3d2-6db6165399a9_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/46365c0c-9c48-49c4-a3d2-6db6165399a9/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/46365c0c-9c48-49c4-a3d2-6db6165399a9/ModelGeometryTrimBim',
  //               etag: '1567432698'
  //             }
  //           }
  //         },
  //         {
  //           id: 'e97a986e-9977-4c9c-806c-d36a1a949afe',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-06T12:02:24Z',
  //                 lastModifiedTime: '2019-06-06T12:02:24Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cover 52',
  //                 manufacturer: 'ad53b956-e402-4287-88a6-fd3e39f28e9c',
  //                 productLine: 'aaff56db-106d-4449-9b97-4131d94db27c',
  //                 sheet: '2c7372f9-f058-4e82-8185-2d1db782bfd2',
  //                 usage: 'Piping',
  //                 category: 'ENDPIECE',
  //                 subcategory: 'ROUNDED'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularEndPieceCover',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-06T12:02:24Z',
  //                 lastModifiedTime: '2019-06-06T12:02:24Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Diameter1Description: '52',
  //                 Diameter1: 52,
  //                 Length2: 14,
  //                 Length3: 0,
  //                 ConnectionType1: 15,
  //                 Length1: 0,
  //                 ExternalLength1: 32,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'Unspecified',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'ROUNDED',
  //                 Type: 'Cover',
  //                 Language: 'EN-EN',
  //                 ProductSeries: '1M',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'e97a986e-9977-4c9c-806c-d36a1a949afe_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/e97a986e-9977-4c9c-806c-d36a1a949afe/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/e97a986e-9977-4c9c-806c-d36a1a949afe/ModelGeometryTrimBim',
  //               etag: '1567432703'
  //             }
  //           }
  //         }
  //       ],
  //       '46365c0c-9c48-49c4-a3d2-6db6165399a9'
  //     ],
  //     [
  //       [
  //         {
  //           property: 'Type',
  //           selectedValue: {
  //             value: 'Cover',
  //             displayValue: 'Cover',
  //             disabled: false,
  //             softSelected: true,
  //             measureUnit: MeasureUnit.none
  //           }
  //         }
  //       ],
  //       [
  //         {
  //           property: 'Diameter1Description',
  //           selectedValue: {
  //             value: '89',
  //             displayValue: '89',
  //             disabled: false,
  //             softSelected: false,
  //             measureUnit: MeasureUnit.none
  //           }
  //         }
  //       ],
  //       [
  //         {
  //           id: 'cbc06150-3e39-43f2-b3bf-bb90dacf8f26',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-06T12:02:07Z',
  //                 lastModifiedTime: '2019-06-06T12:02:07Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cover 16',
  //                 manufacturer: 'ad53b956-e402-4287-88a6-fd3e39f28e9c',
  //                 productLine: 'aaff56db-106d-4449-9b97-4131d94db27c',
  //                 sheet: '2c7372f9-f058-4e82-8185-2d1db782bfd2',
  //                 usage: 'Piping',
  //                 category: 'ENDPIECE',
  //                 subcategory: 'ROUNDED'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularEndPieceCover',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-06T12:02:07Z',
  //                 lastModifiedTime: '2019-06-06T12:02:07Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Diameter1Description: '16',
  //                 Diameter1: 16,
  //                 Length2: 15,
  //                 Length3: 0,
  //                 ConnectionType1: 15,
  //                 Length1: 0,
  //                 ExternalLength1: 11,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'Unspecified',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'ROUNDED',
  //                 Type: 'Cover',
  //                 Language: 'EN-EN',
  //                 ProductSeries: '1M',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'cbc06150-3e39-43f2-b3bf-bb90dacf8f26_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/cbc06150-3e39-43f2-b3bf-bb90dacf8f26/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/cbc06150-3e39-43f2-b3bf-bb90dacf8f26/ModelGeometryTrimBim',
  //               etag: '1567432694'
  //             }
  //           }
  //         },
  //         {
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-06T12:02:14Z',
  //                 lastModifiedTime: '2019-06-06T12:02:14Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cover 89',
  //                 manufacturer: 'ad53b956-e402-4287-88a6-fd3e39f28e9c',
  //                 productLine: 'aaff56db-106d-4449-9b97-4131d94db27c',
  //                 sheet: '2c7372f9-f058-4e82-8185-2d1db782bfd2',
  //                 usage: 'Piping',
  //                 category: 'ENDPIECE',
  //                 subcategory: 'ROUNDED'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularEndPieceCover',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-06T12:02:14Z',
  //                 lastModifiedTime: '2019-06-06T12:02:14Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Diameter1Description: '89',
  //                 Diameter1: 89,
  //                 Length2: 39,
  //                 Length3: 0,
  //                 ConnectionType1: 15,
  //                 Length1: 0,
  //                 ExternalLength1: 38,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'Unspecified',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'ROUNDED',
  //                 Type: 'Cover',
  //                 Language: 'EN-EN',
  //                 ProductSeries: '1M',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 '46365c0c-9c48-49c4-a3d2-6db6165399a9_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/46365c0c-9c48-49c4-a3d2-6db6165399a9/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/46365c0c-9c48-49c4-a3d2-6db6165399a9/ModelGeometryTrimBim',
  //               etag: '1567432698'
  //             }
  //           }
  //         },
  //         {
  //           id: 'e97a986e-9977-4c9c-806c-d36a1a949afe',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-06T12:02:24Z',
  //                 lastModifiedTime: '2019-06-06T12:02:24Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cover 52',
  //                 manufacturer: 'ad53b956-e402-4287-88a6-fd3e39f28e9c',
  //                 productLine: 'aaff56db-106d-4449-9b97-4131d94db27c',
  //                 sheet: '2c7372f9-f058-4e82-8185-2d1db782bfd2',
  //                 usage: 'Piping',
  //                 category: 'ENDPIECE',
  //                 subcategory: 'ROUNDED'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularEndPieceCover',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-06T12:02:24Z',
  //                 lastModifiedTime: '2019-06-06T12:02:24Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Diameter1Description: '52',
  //                 Diameter1: 52,
  //                 Length2: 14,
  //                 Length3: 0,
  //                 ConnectionType1: 15,
  //                 Length1: 0,
  //                 ExternalLength1: 32,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'Unspecified',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'ROUNDED',
  //                 Type: 'Cover',
  //                 Language: 'EN-EN',
  //                 ProductSeries: '1M',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'e97a986e-9977-4c9c-806c-d36a1a949afe_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/e97a986e-9977-4c9c-806c-d36a1a949afe/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/e97a986e-9977-4c9c-806c-d36a1a949afe/ModelGeometryTrimBim',
  //               etag: '1567432703'
  //             }
  //           }
  //         }
  //       ],
  //       ''
  //     ]
  //   )
  //   .it(
  //     'test findTrimbleIdBasedOnProperties',
  //     (softSelectedItems, selectedItems, dataList, expectedFoundTrimbleId) => {
  //       component.dataLists = dataList;

  //       component.properties = [
  //         { propertyName: 'Type' },
  //         { propertyName: 'Diameter1Description' }
  //       ];
  //       component.selectedItems = selectedItems;

  //       const foundtrimbleIdResult = (component as any).findTrimbleIdBasedOnProperties(
  //         softSelectedItems
  //       );

  //       expect(foundtrimbleIdResult).toBe(expectedFoundTrimbleId);
  //     }
  //   );

  // using
  //   .cases(
  //     [
  //       [
  //         {
  //           property: 'Type',
  //           selectedValue: {
  //             value: 'Cover',
  //             displayValue: 'Cover',
  //             disabled: false,
  //             softSelected: true,
  //             measureUnit: MeasureUnit.none
  //           }
  //         }
  //       ],
  //       false
  //     ],
  //     [
  //       [
  //         {
  //           property: 'Diameter1',
  //           selectedValue: {
  //             value: 'Cover',
  //             displayValue: 'Cover',
  //             disabled: false,
  //             softSelected: true,
  //             measureUnit: MeasureUnit.none
  //           }
  //         }
  //       ],
  //       true
  //     ],
  //     [
  //       [
  //         {
  //           property: 'Type',
  //           selectedValue: undefined
  //         }
  //       ],
  //       true
  //     ],
  //     [
  //       [
  //         {
  //           property: 'Type',
  //           selectedValue: {
  //             value: 'Cover',
  //             displayValue: undefined,
  //             disabled: false,
  //             softSelected: true,
  //             measureUnit: MeasureUnit.none
  //           }
  //         }
  //       ],
  //       true
  //     ],
  //     [[], true],
  //     [null, true]
  //   )
  //   .it(
  //     'testShouldSearchAppear',
  //     (selectedItems, expectedShouldSearchAppearResult) => {
  //       component.selectedItems = selectedItems;

  //       const shouldSearchAppearResult = component.shouldSearchAppear('Type');

  //       expect(shouldSearchAppearResult).toBe(expectedShouldSearchAppearResult);
  //     }
  //   );

  // using
  //   .cases(
  //     [
  //       [
  //         {
  //           property: 'Type',
  //           selectedValue: {
  //             value: 'Cover',
  //             displayValue: 'Cover',
  //             disabled: false,
  //             softSelected: true,
  //             measureUnit: MeasureUnit.none
  //           }
  //         }
  //       ],
  //       'Cover'
  //     ],
  //     [
  //       [
  //         {
  //           property: 'Diameter1',
  //           selectedValue: {
  //             value: 'Cover',
  //             displayValue: 'Cover',
  //             disabled: false,
  //             softSelected: true,
  //             measureUnit: MeasureUnit.none
  //           }
  //         }
  //       ],
  //       undefined
  //     ],
  //     [
  //       [
  //         {
  //           property: 'Type',
  //           selectedValue: undefined
  //         }
  //       ],
  //       undefined
  //     ],
  //     [
  //       [
  //         {
  //           property: 'Type',
  //           selectedValue: {
  //             value: 'Cover',
  //             displayValue: undefined,
  //             disabled: false,
  //             softSelected: true,
  //             measureUnit: MeasureUnit.none
  //           }
  //         }
  //       ],
  //       undefined
  //     ],
  //     [[], undefined],
  //     [null, undefined]
  //   )
  //   .it(
  //     'test getSelectedValue',
  //     (selectedItems, expectedGetSelectedValueResult) => {
  //       component.selectedItems = selectedItems;

  //       const getSelectedValueResult = component.getSelectedValue('Type');

  //       expect(getSelectedValueResult).toBe(expectedGetSelectedValueResult);
  //     }
  //   );

  // using
  //   .cases(
  //     [
  //       [
  //         {
  //           displayValue: 'DN 10',
  //           value: 'DN10',
  //           measureUnit: MeasureUnit.DN
  //         },
  //         {
  //           displayValue: 'DN 12',
  //           value: 'DN11',
  //           measureUnit: MeasureUnit.DN
  //         }
  //       ],
  //       false
  //     ],
  //     [
  //       [
  //         {
  //           displayValue: 'DN 11',
  //           value: 'DN11',
  //           measureUnit: MeasureUnit.DN
  //         }
  //       ],
  //       true
  //     ],
  //     [
  //       [
  //         {
  //           displayValue: 'DN11',
  //           value: 'DN 11',
  //           measureUnit: MeasureUnit.DN
  //         }
  //       ],
  //       true
  //     ],
  //     [undefined, false]
  //   )
  //   .it('test isPerfectmatch', (listItems, expectedResult) => {
  //     const index = 0;
  //     component.searchValuesMap = { ['Type']: 'DN 11' };
  //     spyOn(component as any, 'getListComponent').and.returnValue({
  //       selectedItems: undefined,
  //       items: listItems
  //     });

  //     const result = (component as any).isPerfectMatch('Type', index);

  //     expect(result).toEqual(expectedResult);
  //   });

  // using
  //   .cases(
  //     [
  //       [
  //         {
  //           property: 'Type',
  //           selectedValue: {
  //             value: 'Cross Distributor F/F/F/F',
  //             displayValue: 'Cross Distributor F/F/F/F',
  //             measureUnit: MeasureUnit.none,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         },
  //         {
  //           property: 'Diameter2Description',
  //           selectedValue: {
  //             value: '22',
  //             displayValue: '22',
  //             measureUnit: MeasureUnit.none,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         },
  //         {
  //           property: 'Diameter3Description',
  //           selectedValue: {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: MeasureUnit.none,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         }
  //       ],
  //       ['Diameter1Description', 'Diameter4Description'],
  //       {
  //         Type: [
  //           {
  //             value: 'Cross Distributor F/F/F/F',
  //             displayValue: 'Cross Distributor F/F/F/F',
  //             measureUnit: 0,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: 'Cross F/F/F/F',
  //             displayValue: 'Cross F/F/F/F',
  //             measureUnit: 0,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter1Description: [
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '22',
  //             displayValue: '22',
  //             measureUnit: 0,
  //             sortingValue: 22,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '28',
  //             displayValue: '28',
  //             measureUnit: 0,
  //             sortingValue: 28,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter2Description: [
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '22',
  //             displayValue: '22',
  //             measureUnit: 0,
  //             sortingValue: 22,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '28',
  //             displayValue: '28',
  //             measureUnit: 0,
  //             sortingValue: 28,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter3Description: [
  //           {
  //             value: '12',
  //             displayValue: '12',
  //             measureUnit: 0,
  //             sortingValue: 12,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter4Description: [
  //           {
  //             value: '12',
  //             displayValue: '12',
  //             measureUnit: 0,
  //             sortingValue: 12,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ]
  //       },
  //       {
  //         Type: [
  //           {
  //             value: 'Cross Distributor F/F/F/F',
  //             displayValue: 'Cross Distributor F/F/F/F',
  //             measureUnit: 0,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: 'Cross F/F/F/F',
  //             displayValue: 'Cross F/F/F/F',
  //             measureUnit: 0,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter1Description: [
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '22',
  //             displayValue: '22',
  //             measureUnit: 0,
  //             sortingValue: 22,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '28',
  //             displayValue: '28',
  //             measureUnit: 0,
  //             sortingValue: 28,
  //             disabled: true,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter2Description: [
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '22',
  //             displayValue: '22',
  //             measureUnit: 0,
  //             sortingValue: 22,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '28',
  //             displayValue: '28',
  //             measureUnit: 0,
  //             sortingValue: 28,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter3Description: [
  //           {
  //             value: '12',
  //             displayValue: '12',
  //             measureUnit: 0,
  //             sortingValue: 12,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter4Description: [
  //           {
  //             value: '12',
  //             displayValue: '12',
  //             measureUnit: 0,
  //             sortingValue: 12,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ]
  //       },
  //       [
  //         {
  //           id: 'e9974939-be09-4eac-a9d2-7c7c16e07c90',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:46Z',
  //                 lastModifiedTime: '2019-06-24T12:38:46Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross Distributor F/F/F/F 18-18-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:46Z',
  //                 lastModifiedTime: '2019-06-24T12:38:46Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 16,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 16,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 18,
  //                 Diameter2Description: '18',
  //                 Length2: 16,
  //                 ExternalLength2: 20,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 18,
  //                 Diameter1Description: '18',
  //                 Length1: 16,
  //                 ExternalLength1: 20,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343412431',
  //                 ManufacturerArtNo: '1241811815.1',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross Distributor F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'Cross Distributor',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'e9974939-be09-4eac-a9d2-7c7c16e07c90_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/e9974939-be09-4eac-a9d2-7c7c16e07c90/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/e9974939-be09-4eac-a9d2-7c7c16e07c90/ModelGeometryTrimBim',
  //               etag: '1566563719'
  //             }
  //           }
  //         },
  //         {
  //           id: 'd75a6747-d16f-4b79-ab0a-28d1ca9d1fad',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross F/F/F/F 18-18-12-12',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 12,
  //                 Diameter4Description: '12',
  //                 Length4: 42.5,
  //                 ExternalLength4: 16,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 12,
  //                 Diameter3Description: '12',
  //                 Length3: 42.5,
  //                 ExternalLength3: 16,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 18,
  //                 Diameter2Description: '18',
  //                 Length2: 17,
  //                 ExternalLength2: 20,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 18,
  //                 Diameter1Description: '18',
  //                 Length1: 17,
  //                 ExternalLength1: 20,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343334818',
  //                 ManufacturerArtNo: '1241801812',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'FFFF',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'd75a6747-d16f-4b79-ab0a-28d1ca9d1fad_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/d75a6747-d16f-4b79-ab0a-28d1ca9d1fad/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/d75a6747-d16f-4b79-ab0a-28d1ca9d1fad/ModelGeometryTrimBim',
  //               etag: '1566563719'
  //             }
  //           }
  //         },
  //         {
  //           id: '45c608cb-29d1-4322-8901-4b69dc538b4b',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross F/F/F/F 22-22-12-12',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 12,
  //                 Diameter4Description: '12',
  //                 Length4: 42.5,
  //                 ExternalLength4: 16,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 12,
  //                 Diameter3Description: '12',
  //                 Length3: 42.5,
  //                 ExternalLength3: 16,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 22,
  //                 Diameter2Description: '22',
  //                 Length2: 11,
  //                 ExternalLength2: 24,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 22,
  //                 Diameter1Description: '22',
  //                 Length1: 11,
  //                 ExternalLength1: 24,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343334832',
  //                 ManufacturerArtNo: '1241802212',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'FFFF',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 '45c608cb-29d1-4322-8901-4b69dc538b4b_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/45c608cb-29d1-4322-8901-4b69dc538b4b/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/45c608cb-29d1-4322-8901-4b69dc538b4b/ModelGeometryTrimBim',
  //               etag: '1566563719'
  //             }
  //           }
  //         },
  //         {
  //           id: 'fd689278-756f-4ad1-b54e-fb915a3c5b7b',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross Distributor F/F/F/F 15-15-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 16,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 16,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 15,
  //                 Diameter2Description: '15',
  //                 Length2: 16,
  //                 ExternalLength2: 18,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 15,
  //                 Diameter1Description: '15',
  //                 Length1: 16,
  //                 ExternalLength1: 18,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343412424',
  //                 ManufacturerArtNo: '12418115.1',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross Distributor F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'Cross Distributor',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'fd689278-756f-4ad1-b54e-fb915a3c5b7b_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/fd689278-756f-4ad1-b54e-fb915a3c5b7b/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/fd689278-756f-4ad1-b54e-fb915a3c5b7b/ModelGeometryTrimBim',
  //               etag: '1566563719'
  //             }
  //           }
  //         },
  //         {
  //           id: '2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross F/F/F/F 18-18-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 42.5,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 42.5,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 18,
  //                 Diameter2Description: '18',
  //                 Length2: 16,
  //                 ExternalLength2: 20,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 18,
  //                 Diameter1Description: '18',
  //                 Length1: 16,
  //                 ExternalLength1: 20,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343334825',
  //                 ManufacturerArtNo: '1241801815',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'FFFF',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 '2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b/ModelGeometryTrimBim',
  //               etag: '1566563720'
  //             }
  //           }
  //         },
  //         {
  //           id: 'd4ff3c35-d0f8-401e-9833-9020366c0d5f',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross Distributor F/F/F/F 22-22-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 16,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 16,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 22,
  //                 Diameter2Description: '22',
  //                 Length2: 16,
  //                 ExternalLength2: 24,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 22,
  //                 Diameter1Description: '22',
  //                 Length1: 16,
  //                 ExternalLength1: 24,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343412448',
  //                 ManufacturerArtNo: '1241812215.1',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross Distributor F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'Cross Distributor',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'd4ff3c35-d0f8-401e-9833-9020366c0d5f_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/d4ff3c35-d0f8-401e-9833-9020366c0d5f/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/d4ff3c35-d0f8-401e-9833-9020366c0d5f/ModelGeometryTrimBim',
  //               etag: '1566563720'
  //             }
  //           }
  //         },
  //         {
  //           id: 'f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross Distributor F/F/F/F 28-28-18-18',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 18,
  //                 Diameter4Description: '18',
  //                 Length4: 16,
  //                 ExternalLength4: 20,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 18,
  //                 Diameter3Description: '18',
  //                 Length3: 16,
  //                 ExternalLength3: 20,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 28,
  //                 Diameter2Description: '28',
  //                 Length2: 19,
  //                 ExternalLength2: 27,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 28,
  //                 Diameter1Description: '28',
  //                 Length1: 19,
  //                 ExternalLength1: 27,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343412462',
  //                 ManufacturerArtNo: '1241812818.1',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross Distributor F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'Cross Distributor',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e/ModelGeometryTrimBim',
  //               etag: '1566563720'
  //             }
  //           }
  //         },
  //         {
  //           id: 'aa60a0f5-379a-40b6-8beb-3b9f826a03f1',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross F/F/F/F 15-15-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 42.5,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 42.5,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 15,
  //                 Diameter2Description: '15',
  //                 Length2: 18,
  //                 ExternalLength2: 18,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 15,
  //                 Diameter1Description: '15',
  //                 Length1: 18,
  //                 ExternalLength1: 18,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343334795',
  //                 ManufacturerArtNo: '12418015',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'FFFF',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'aa60a0f5-379a-40b6-8beb-3b9f826a03f1_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/aa60a0f5-379a-40b6-8beb-3b9f826a03f1/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/aa60a0f5-379a-40b6-8beb-3b9f826a03f1/ModelGeometryTrimBim',
  //               etag: '1566563720'
  //             }
  //           }
  //         },
  //         {
  //           id: '82929670-4e5d-407b-8e1f-adbaffed5552',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross Distributor F/F/F/F 28-28-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 16,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 16,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 28,
  //                 Diameter2Description: '28',
  //                 Length2: 19,
  //                 ExternalLength2: 27,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 28,
  //                 Diameter1Description: '28',
  //                 Length1: 19,
  //                 ExternalLength1: 27,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343412455',
  //                 ManufacturerArtNo: '1241812815.1',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross Distributor F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'Cross Distributor',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 '82929670-4e5d-407b-8e1f-adbaffed5552_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/82929670-4e5d-407b-8e1f-adbaffed5552/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/82929670-4e5d-407b-8e1f-adbaffed5552/ModelGeometryTrimBim',
  //               etag: '1566563720'
  //             }
  //           }
  //         },
  //         {
  //           id: 'a12c7bb1-33e5-4c7c-a37a-baeb1d800e85',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:49Z',
  //                 lastModifiedTime: '2019-06-24T12:38:49Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross F/F/F/F 22-22-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:49Z',
  //                 lastModifiedTime: '2019-06-24T12:38:49Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 42.5,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 42.5,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 22,
  //                 Diameter2Description: '22',
  //                 Length2: 16,
  //                 ExternalLength2: 24,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 22,
  //                 Diameter1Description: '22',
  //                 Length1: 16,
  //                 ExternalLength1: 24,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343334849',
  //                 ManufacturerArtNo: '1241802215',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'FFFF',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'a12c7bb1-33e5-4c7c-a37a-baeb1d800e85_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/a12c7bb1-33e5-4c7c-a37a-baeb1d800e85/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/a12c7bb1-33e5-4c7c-a37a-baeb1d800e85/ModelGeometryTrimBim',
  //               etag: '1566563720'
  //             }
  //           }
  //         },
  //         {
  //           id: 'c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:49Z',
  //                 lastModifiedTime: '2019-06-24T12:38:49Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross Distributor F/F/F/F 22-22-18-18',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:49Z',
  //                 lastModifiedTime: '2019-06-24T12:38:49Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 18,
  //                 Diameter4Description: '18',
  //                 Length4: 16,
  //                 ExternalLength4: 20,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 18,
  //                 Diameter3Description: '18',
  //                 Length3: 16,
  //                 ExternalLength3: 20,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 22,
  //                 Diameter2Description: '22',
  //                 Length2: 16,
  //                 ExternalLength2: 24,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 22,
  //                 Diameter1Description: '22',
  //                 Length1: 16,
  //                 ExternalLength1: 24,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343411021',
  //                 ManufacturerArtNo: '1241812218.1',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross Distributor F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'Cross Distributor',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78/ModelGeometryTrimBim',
  //               etag: '1566563721'
  //             }
  //           }
  //         },
  //         {
  //           id: '18b98f3f-5953-44fb-9acc-2f0236d64966',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:49Z',
  //                 lastModifiedTime: '2019-06-24T12:38:49Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross F/F/F/F 15-15-12-12',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:49Z',
  //                 lastModifiedTime: '2019-06-24T12:38:49Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 12,
  //                 Diameter4Description: '12',
  //                 Length4: 42.5,
  //                 ExternalLength4: 16,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 12,
  //                 Diameter3Description: '12',
  //                 Length3: 42.5,
  //                 ExternalLength3: 16,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 15,
  //                 Diameter2Description: '15',
  //                 Length2: 17,
  //                 ExternalLength2: 18,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 15,
  //                 Diameter1Description: '15',
  //                 Length1: 17,
  //                 ExternalLength1: 18,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343334801',
  //                 ManufacturerArtNo: '1241801512',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'FFFF',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 '18b98f3f-5953-44fb-9acc-2f0236d64966_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/18b98f3f-5953-44fb-9acc-2f0236d64966/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/18b98f3f-5953-44fb-9acc-2f0236d64966/ModelGeometryTrimBim',
  //               etag: '1566563721'
  //             }
  //           }
  //         }
  //       ]
  //     ],
  //     [[], [], {}, {}, []],
  //     [
  //       [
  //         {
  //           property: 'Type',
  //           selectedValue: {
  //             value: 'Cross Distributor F/F/F/F',
  //             displayValue: 'Cross Distributor F/F/F/F',
  //             measureUnit: MeasureUnit.none,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         },
  //         {
  //           property: 'Diameter2Description',
  //           selectedValue: {
  //             value: '22',
  //             displayValue: '22',
  //             measureUnit: MeasureUnit.none,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         },
  //         {
  //           property: 'Diameter3Description',
  //           selectedValue: {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: MeasureUnit.none,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         }
  //       ],
  //       ['Diameter1Description', 'Diameter4Description'],
  //       {
  //         Type: [
  //           {
  //             value: 'Cross Distributor F/F/F/F',
  //             displayValue: 'Cross Distributor F/F/F/F',
  //             measureUnit: 0,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: 'Cross F/F/F/F',
  //             displayValue: 'Cross F/F/F/F',
  //             measureUnit: 0,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter1Description: [
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '22',
  //             displayValue: '22',
  //             measureUnit: 0,
  //             sortingValue: 22,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '28',
  //             displayValue: '28',
  //             measureUnit: 0,
  //             sortingValue: 28,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter2Description: [
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '22',
  //             displayValue: '22',
  //             measureUnit: 0,
  //             sortingValue: 22,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '28',
  //             displayValue: '28',
  //             measureUnit: 0,
  //             sortingValue: 28,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter3Description: [
  //           {
  //             value: '12',
  //             displayValue: '12',
  //             measureUnit: 0,
  //             sortingValue: 12,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter4Description: [
  //           {
  //             value: '12',
  //             displayValue: '12',
  //             measureUnit: 0,
  //             sortingValue: 12,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ]
  //       },
  //       {
  //         Type: [
  //           {
  //             value: 'Cross Distributor F/F/F/F',
  //             displayValue: 'Cross Distributor F/F/F/F',
  //             measureUnit: 0,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: 'Cross F/F/F/F',
  //             displayValue: 'Cross F/F/F/F',
  //             measureUnit: 0,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter1Description: [
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '22',
  //             displayValue: '22',
  //             measureUnit: 0,
  //             sortingValue: 22,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '28',
  //             displayValue: '28',
  //             measureUnit: 0,
  //             sortingValue: 28,
  //             disabled: true,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter2Description: [
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '22',
  //             displayValue: '22',
  //             measureUnit: 0,
  //             sortingValue: 22,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '28',
  //             displayValue: '28',
  //             measureUnit: 0,
  //             sortingValue: 28,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter3Description: [
  //           {
  //             value: '12',
  //             displayValue: '12',
  //             measureUnit: 0,
  //             sortingValue: 12,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter4Description: [
  //           {
  //             value: '12',
  //             displayValue: '12',
  //             measureUnit: 0,
  //             sortingValue: 12,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ]
  //       },
  //       [
  //         {
  //           id: 'e9974939-be09-4eac-a9d2-7c7c16e07c90',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:46Z',
  //                 lastModifiedTime: '2019-06-24T12:38:46Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross Distributor F/F/F/F 18-18-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:46Z',
  //                 lastModifiedTime: '2019-06-24T12:38:46Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 16,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 16,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 18,
  //                 Diameter2Description: '18',
  //                 Length2: 16,
  //                 ExternalLength2: 20,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 18,
  //                 Diameter1Description: '18',
  //                 Length1: 16,
  //                 ExternalLength1: 20,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343412431',
  //                 ManufacturerArtNo: '1241811815.1',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross Distributor F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'Cross Distributor',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'e9974939-be09-4eac-a9d2-7c7c16e07c90_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/e9974939-be09-4eac-a9d2-7c7c16e07c90/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/e9974939-be09-4eac-a9d2-7c7c16e07c90/ModelGeometryTrimBim',
  //               etag: '1566563719'
  //             }
  //           }
  //         },
  //         {
  //           id: 'd75a6747-d16f-4b79-ab0a-28d1ca9d1fad',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross F/F/F/F 18-18-12-12',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 12,
  //                 Diameter4Description: '12',
  //                 Length4: 42.5,
  //                 ExternalLength4: 16,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 12,
  //                 Diameter3Description: '12',
  //                 Length3: 42.5,
  //                 ExternalLength3: 16,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 18,
  //                 Diameter2Description: '18',
  //                 Length2: 17,
  //                 ExternalLength2: 20,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 18,
  //                 Diameter1Description: '18',
  //                 Length1: 17,
  //                 ExternalLength1: 20,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343334818',
  //                 ManufacturerArtNo: '1241801812',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'FFFF',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'd75a6747-d16f-4b79-ab0a-28d1ca9d1fad_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/d75a6747-d16f-4b79-ab0a-28d1ca9d1fad/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/d75a6747-d16f-4b79-ab0a-28d1ca9d1fad/ModelGeometryTrimBim',
  //               etag: '1566563719'
  //             }
  //           }
  //         },
  //         {
  //           id: '45c608cb-29d1-4322-8901-4b69dc538b4b',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross F/F/F/F 22-22-12-12',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 12,
  //                 Diameter4Description: '12',
  //                 Length4: 42.5,
  //                 ExternalLength4: 16,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 12,
  //                 Diameter3Description: '12',
  //                 Length3: 42.5,
  //                 ExternalLength3: 16,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 22,
  //                 Diameter2Description: '22',
  //                 Length2: 11,
  //                 ExternalLength2: 24,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 22,
  //                 Diameter1Description: '22',
  //                 Length1: 11,
  //                 ExternalLength1: 24,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343334832',
  //                 ManufacturerArtNo: '1241802212',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'FFFF',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 '45c608cb-29d1-4322-8901-4b69dc538b4b_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/45c608cb-29d1-4322-8901-4b69dc538b4b/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/45c608cb-29d1-4322-8901-4b69dc538b4b/ModelGeometryTrimBim',
  //               etag: '1566563719'
  //             }
  //           }
  //         },
  //         {
  //           id: 'fd689278-756f-4ad1-b54e-fb915a3c5b7b',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross Distributor F/F/F/F 15-15-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 16,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 16,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 15,
  //                 Diameter2Description: '15',
  //                 Length2: 16,
  //                 ExternalLength2: 18,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 15,
  //                 Diameter1Description: '15',
  //                 Length1: 16,
  //                 ExternalLength1: 18,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343412424',
  //                 ManufacturerArtNo: '12418115.1',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross Distributor F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'Cross Distributor',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'fd689278-756f-4ad1-b54e-fb915a3c5b7b_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/fd689278-756f-4ad1-b54e-fb915a3c5b7b/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/fd689278-756f-4ad1-b54e-fb915a3c5b7b/ModelGeometryTrimBim',
  //               etag: '1566563719'
  //             }
  //           }
  //         },
  //         {
  //           id: '2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross F/F/F/F 18-18-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 42.5,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 42.5,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 18,
  //                 Diameter2Description: '18',
  //                 Length2: 16,
  //                 ExternalLength2: 20,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 18,
  //                 Diameter1Description: '18',
  //                 Length1: 16,
  //                 ExternalLength1: 20,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343334825',
  //                 ManufacturerArtNo: '1241801815',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'FFFF',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 '2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b/ModelGeometryTrimBim',
  //               etag: '1566563720'
  //             }
  //           }
  //         },
  //         {
  //           id: 'd4ff3c35-d0f8-401e-9833-9020366c0d5f',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross Distributor F/F/F/F 22-22-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 16,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 16,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 22,
  //                 Diameter2Description: '22',
  //                 Length2: 16,
  //                 ExternalLength2: 24,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 22,
  //                 Diameter1Description: '22',
  //                 Length1: 16,
  //                 ExternalLength1: 24,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343412448',
  //                 ManufacturerArtNo: '1241812215.1',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross Distributor F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'Cross Distributor',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'd4ff3c35-d0f8-401e-9833-9020366c0d5f_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/d4ff3c35-d0f8-401e-9833-9020366c0d5f/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/d4ff3c35-d0f8-401e-9833-9020366c0d5f/ModelGeometryTrimBim',
  //               etag: '1566563720'
  //             }
  //           }
  //         },
  //         {
  //           id: 'f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross Distributor F/F/F/F 28-28-18-18',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 18,
  //                 Diameter4Description: '18',
  //                 Length4: 16,
  //                 ExternalLength4: 20,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 18,
  //                 Diameter3Description: '18',
  //                 Length3: 16,
  //                 ExternalLength3: 20,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 28,
  //                 Diameter2Description: '28',
  //                 Length2: 19,
  //                 ExternalLength2: 27,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 28,
  //                 Diameter1Description: '28',
  //                 Length1: 19,
  //                 ExternalLength1: 27,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343412462',
  //                 ManufacturerArtNo: '1241812818.1',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross Distributor F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'Cross Distributor',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e/ModelGeometryTrimBim',
  //               etag: '1566563720'
  //             }
  //           }
  //         },
  //         {
  //           id: 'aa60a0f5-379a-40b6-8beb-3b9f826a03f1',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross F/F/F/F 15-15-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 42.5,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 42.5,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 15,
  //                 Diameter2Description: '15',
  //                 Length2: 18,
  //                 ExternalLength2: 18,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 15,
  //                 Diameter1Description: '15',
  //                 Length1: 18,
  //                 ExternalLength1: 18,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343334795',
  //                 ManufacturerArtNo: '12418015',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'FFFF',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'aa60a0f5-379a-40b6-8beb-3b9f826a03f1_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/aa60a0f5-379a-40b6-8beb-3b9f826a03f1/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/aa60a0f5-379a-40b6-8beb-3b9f826a03f1/ModelGeometryTrimBim',
  //               etag: '1566563720'
  //             }
  //           }
  //         },
  //         {
  //           id: '82929670-4e5d-407b-8e1f-adbaffed5552',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross Distributor F/F/F/F 28-28-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 16,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 16,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 28,
  //                 Diameter2Description: '28',
  //                 Length2: 19,
  //                 ExternalLength2: 27,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 28,
  //                 Diameter1Description: '28',
  //                 Length1: 19,
  //                 ExternalLength1: 27,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343412455',
  //                 ManufacturerArtNo: '1241812815.1',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross Distributor F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'Cross Distributor',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 '82929670-4e5d-407b-8e1f-adbaffed5552_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/82929670-4e5d-407b-8e1f-adbaffed5552/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/82929670-4e5d-407b-8e1f-adbaffed5552/ModelGeometryTrimBim',
  //               etag: '1566563720'
  //             }
  //           }
  //         },
  //         {
  //           id: 'a12c7bb1-33e5-4c7c-a37a-baeb1d800e85',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:49Z',
  //                 lastModifiedTime: '2019-06-24T12:38:49Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross F/F/F/F 22-22-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:49Z',
  //                 lastModifiedTime: '2019-06-24T12:38:49Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 42.5,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 42.5,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 22,
  //                 Diameter2Description: '22',
  //                 Length2: 16,
  //                 ExternalLength2: 24,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 22,
  //                 Diameter1Description: '22',
  //                 Length1: 16,
  //                 ExternalLength1: 24,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343334849',
  //                 ManufacturerArtNo: '1241802215',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'FFFF',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'a12c7bb1-33e5-4c7c-a37a-baeb1d800e85_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/a12c7bb1-33e5-4c7c-a37a-baeb1d800e85/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/a12c7bb1-33e5-4c7c-a37a-baeb1d800e85/ModelGeometryTrimBim',
  //               etag: '1566563720'
  //             }
  //           }
  //         },
  //         {
  //           id: 'c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:49Z',
  //                 lastModifiedTime: '2019-06-24T12:38:49Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross Distributor F/F/F/F 22-22-18-18',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:49Z',
  //                 lastModifiedTime: '2019-06-24T12:38:49Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 18,
  //                 Diameter4Description: '18',
  //                 Length4: 16,
  //                 ExternalLength4: 20,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 18,
  //                 Diameter3Description: '18',
  //                 Length3: 16,
  //                 ExternalLength3: 20,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 22,
  //                 Diameter2Description: '22',
  //                 Length2: 16,
  //                 ExternalLength2: 24,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Length1: 16,
  //                 ExternalLength1: 24,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343411021',
  //                 ManufacturerArtNo: '1241812218.1',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross Distributor F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'Cross Distributor',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78/ModelGeometryTrimBim',
  //               etag: '1566563721'
  //             }
  //           }
  //         },
  //         {
  //           id: '18b98f3f-5953-44fb-9acc-2f0236d64966',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:49Z',
  //                 lastModifiedTime: '2019-06-24T12:38:49Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross F/F/F/F 15-15-12-12',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:49Z',
  //                 lastModifiedTime: '2019-06-24T12:38:49Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 12,
  //                 Diameter4Description: '12',
  //                 Length4: 42.5,
  //                 ExternalLength4: 16,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 12,
  //                 Diameter3Description: '12',
  //                 Length3: 42.5,
  //                 ExternalLength3: 16,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 15,
  //                 Diameter2Description: '15',
  //                 Length2: 17,
  //                 ExternalLength2: 18,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 15,
  //                 Diameter1Description: '15',
  //                 Length1: 17,
  //                 ExternalLength1: 18,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343334801',
  //                 ManufacturerArtNo: '1241801512',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'FFFF',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 '18b98f3f-5953-44fb-9acc-2f0236d64966_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/18b98f3f-5953-44fb-9acc-2f0236d64966/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/18b98f3f-5953-44fb-9acc-2f0236d64966/ModelGeometryTrimBim',
  //               etag: '1566563721'
  //             }
  //           }
  //         }
  //       ]
  //     ]
  //   )
  //   .it(
  //     'test filterUnselectedColumns',
  //     (
  //       selectedItems,
  //       unselectedColumns,
  //       selectableProperties,
  //       expectedSelectableProperties,
  //       dataLists
  //     ) => {
  //       component.selectedItems = selectedItems;
  //       component.unselectedProperties = unselectedColumns;
  //       component.selectedProperties = [
  //         'Type',
  //         'Diameter2Description',
  //         'Diameter3Description'
  //       ];
  //       component.selectableProperties = selectableProperties;
  //       component.dataLists = dataLists;

  //       (component as any).filterUnselectedColumns();

  //       expect(component.selectableProperties).toEqual(
  //         expectedSelectableProperties
  //       );
  //     }
  //   );

  // using
  //   .cases(
  //     [
  //       [
  //         {
  //           property: 'Type',
  //           selectedValue: {
  //             value: 'Cross Distributor F/F/F/F',
  //             displayValue: 'Cross Distributor F/F/F/F',
  //             measureUnit: MeasureUnit.none,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         },
  //         {
  //           property: 'Diameter2Description',
  //           selectedValue: {
  //             value: '22',
  //             displayValue: '22',
  //             measureUnit: MeasureUnit.none,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         },
  //         {
  //           property: 'Diameter3Description',
  //           selectedValue: {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: MeasureUnit.none,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         }
  //       ],
  //       ['Type', 'Diameter2Description', 'Diameter3Description'],
  //       {
  //         Type: [
  //           {
  //             value: 'Cross Distributor F/F/F/F',
  //             displayValue: 'Cross Distributor F/F/F/F',
  //             measureUnit: 0,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: 'Cross F/F/F/F',
  //             displayValue: 'Cross F/F/F/F',
  //             measureUnit: 0,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter1Description: [
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '22',
  //             displayValue: '22',
  //             measureUnit: 0,
  //             sortingValue: 22,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '28',
  //             displayValue: '28',
  //             measureUnit: 0,
  //             sortingValue: 28,
  //             disabled: true,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter2Description: [
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '22',
  //             displayValue: '22',
  //             measureUnit: 0,
  //             sortingValue: 22,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '28',
  //             displayValue: '28',
  //             measureUnit: 0,
  //             sortingValue: 28,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter3Description: [
  //           {
  //             value: '12',
  //             displayValue: '12',
  //             measureUnit: 0,
  //             sortingValue: 12,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter4Description: [
  //           {
  //             value: '12',
  //             displayValue: '12',
  //             measureUnit: 0,
  //             sortingValue: 12,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ]
  //       },
  //       {
  //         Type: [
  //           {
  //             value: 'Cross Distributor F/F/F/F',
  //             displayValue: 'Cross Distributor F/F/F/F',
  //             measureUnit: 0,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: 'Cross F/F/F/F',
  //             displayValue: 'Cross F/F/F/F',
  //             measureUnit: 0,
  //             disabled: true,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter1Description: [
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '22',
  //             displayValue: '22',
  //             measureUnit: 0,
  //             sortingValue: 22,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '28',
  //             displayValue: '28',
  //             measureUnit: 0,
  //             sortingValue: 28,
  //             disabled: true,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter2Description: [
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '22',
  //             displayValue: '22',
  //             measureUnit: 0,
  //             sortingValue: 22,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '28',
  //             displayValue: '28',
  //             measureUnit: 0,
  //             sortingValue: 28,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter3Description: [
  //           {
  //             value: '12',
  //             displayValue: '12',
  //             measureUnit: 0,
  //             sortingValue: 12,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter4Description: [
  //           {
  //             value: '12',
  //             displayValue: '12',
  //             measureUnit: 0,
  //             sortingValue: 12,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ]
  //       },
  //       [
  //         {
  //           id: 'e9974939-be09-4eac-a9d2-7c7c16e07c90',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:46Z',
  //                 lastModifiedTime: '2019-06-24T12:38:46Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross Distributor F/F/F/F 18-18-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:46Z',
  //                 lastModifiedTime: '2019-06-24T12:38:46Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 16,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 16,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 18,
  //                 Diameter2Description: '18',
  //                 Length2: 16,
  //                 ExternalLength2: 20,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 18,
  //                 Diameter1Description: '18',
  //                 Length1: 16,
  //                 ExternalLength1: 20,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343412431',
  //                 ManufacturerArtNo: '1241811815.1',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross Distributor F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'Cross Distributor',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'e9974939-be09-4eac-a9d2-7c7c16e07c90_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/e9974939-be09-4eac-a9d2-7c7c16e07c90/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/e9974939-be09-4eac-a9d2-7c7c16e07c90/ModelGeometryTrimBim',
  //               etag: '1566563719'
  //             }
  //           }
  //         },
  //         {
  //           id: 'd75a6747-d16f-4b79-ab0a-28d1ca9d1fad',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross F/F/F/F 18-18-12-12',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 12,
  //                 Diameter4Description: '12',
  //                 Length4: 42.5,
  //                 ExternalLength4: 16,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 12,
  //                 Diameter3Description: '12',
  //                 Length3: 42.5,
  //                 ExternalLength3: 16,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 18,
  //                 Diameter2Description: '18',
  //                 Length2: 17,
  //                 ExternalLength2: 20,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 18,
  //                 Diameter1Description: '18',
  //                 Length1: 17,
  //                 ExternalLength1: 20,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343334818',
  //                 ManufacturerArtNo: '1241801812',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'FFFF',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'd75a6747-d16f-4b79-ab0a-28d1ca9d1fad_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/d75a6747-d16f-4b79-ab0a-28d1ca9d1fad/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/d75a6747-d16f-4b79-ab0a-28d1ca9d1fad/ModelGeometryTrimBim',
  //               etag: '1566563719'
  //             }
  //           }
  //         },
  //         {
  //           id: '45c608cb-29d1-4322-8901-4b69dc538b4b',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross F/F/F/F 22-22-12-12',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 12,
  //                 Diameter4Description: '12',
  //                 Length4: 42.5,
  //                 ExternalLength4: 16,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 12,
  //                 Diameter3Description: '12',
  //                 Length3: 42.5,
  //                 ExternalLength3: 16,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 22,
  //                 Diameter2Description: '22',
  //                 Length2: 11,
  //                 ExternalLength2: 24,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 22,
  //                 Diameter1Description: '22',
  //                 Length1: 11,
  //                 ExternalLength1: 24,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343334832',
  //                 ManufacturerArtNo: '1241802212',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'FFFF',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 '45c608cb-29d1-4322-8901-4b69dc538b4b_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/45c608cb-29d1-4322-8901-4b69dc538b4b/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/45c608cb-29d1-4322-8901-4b69dc538b4b/ModelGeometryTrimBim',
  //               etag: '1566563719'
  //             }
  //           }
  //         },
  //         {
  //           id: 'fd689278-756f-4ad1-b54e-fb915a3c5b7b',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross Distributor F/F/F/F 15-15-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 16,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 16,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 15,
  //                 Diameter2Description: '15',
  //                 Length2: 16,
  //                 ExternalLength2: 18,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 15,
  //                 Diameter1Description: '15',
  //                 Length1: 16,
  //                 ExternalLength1: 18,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343412424',
  //                 ManufacturerArtNo: '12418115.1',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross Distributor F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'Cross Distributor',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'fd689278-756f-4ad1-b54e-fb915a3c5b7b_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/fd689278-756f-4ad1-b54e-fb915a3c5b7b/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/fd689278-756f-4ad1-b54e-fb915a3c5b7b/ModelGeometryTrimBim',
  //               etag: '1566563719'
  //             }
  //           }
  //         },
  //         {
  //           id: '2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross F/F/F/F 18-18-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 42.5,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 42.5,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 18,
  //                 Diameter2Description: '18',
  //                 Length2: 16,
  //                 ExternalLength2: 20,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 18,
  //                 Diameter1Description: '18',
  //                 Length1: 16,
  //                 ExternalLength1: 20,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343334825',
  //                 ManufacturerArtNo: '1241801815',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'FFFF',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 '2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b/ModelGeometryTrimBim',
  //               etag: '1566563720'
  //             }
  //           }
  //         },
  //         {
  //           id: 'd4ff3c35-d0f8-401e-9833-9020366c0d5f',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross Distributor F/F/F/F 22-22-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 16,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 16,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 22,
  //                 Diameter2Description: '22',
  //                 Length2: 16,
  //                 ExternalLength2: 24,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 22,
  //                 Diameter1Description: '22',
  //                 Length1: 16,
  //                 ExternalLength1: 24,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343412448',
  //                 ManufacturerArtNo: '1241812215.1',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross Distributor F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'Cross Distributor',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'd4ff3c35-d0f8-401e-9833-9020366c0d5f_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/d4ff3c35-d0f8-401e-9833-9020366c0d5f/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/d4ff3c35-d0f8-401e-9833-9020366c0d5f/ModelGeometryTrimBim',
  //               etag: '1566563720'
  //             }
  //           }
  //         },
  //         {
  //           id: 'f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross Distributor F/F/F/F 28-28-18-18',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 18,
  //                 Diameter4Description: '18',
  //                 Length4: 16,
  //                 ExternalLength4: 20,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 18,
  //                 Diameter3Description: '18',
  //                 Length3: 16,
  //                 ExternalLength3: 20,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 28,
  //                 Diameter2Description: '28',
  //                 Length2: 19,
  //                 ExternalLength2: 27,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 28,
  //                 Diameter1Description: '28',
  //                 Length1: 19,
  //                 ExternalLength1: 27,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343412462',
  //                 ManufacturerArtNo: '1241812818.1',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross Distributor F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'Cross Distributor',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e/ModelGeometryTrimBim',
  //               etag: '1566563720'
  //             }
  //           }
  //         },
  //         {
  //           id: 'aa60a0f5-379a-40b6-8beb-3b9f826a03f1',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross F/F/F/F 15-15-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 42.5,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 42.5,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 15,
  //                 Diameter2Description: '15',
  //                 Length2: 18,
  //                 ExternalLength2: 18,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 15,
  //                 Diameter1Description: '15',
  //                 Length1: 18,
  //                 ExternalLength1: 18,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343334795',
  //                 ManufacturerArtNo: '12418015',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'FFFF',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'aa60a0f5-379a-40b6-8beb-3b9f826a03f1_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/aa60a0f5-379a-40b6-8beb-3b9f826a03f1/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/aa60a0f5-379a-40b6-8beb-3b9f826a03f1/ModelGeometryTrimBim',
  //               etag: '1566563720'
  //             }
  //           }
  //         },
  //         {
  //           id: '82929670-4e5d-407b-8e1f-adbaffed5552',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross Distributor F/F/F/F 28-28-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 16,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 16,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 28,
  //                 Diameter2Description: '28',
  //                 Length2: 19,
  //                 ExternalLength2: 27,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 28,
  //                 Diameter1Description: '28',
  //                 Length1: 19,
  //                 ExternalLength1: 27,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343412455',
  //                 ManufacturerArtNo: '1241812815.1',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross Distributor F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'Cross Distributor',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 '82929670-4e5d-407b-8e1f-adbaffed5552_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/82929670-4e5d-407b-8e1f-adbaffed5552/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/82929670-4e5d-407b-8e1f-adbaffed5552/ModelGeometryTrimBim',
  //               etag: '1566563720'
  //             }
  //           }
  //         },
  //         {
  //           id: 'a12c7bb1-33e5-4c7c-a37a-baeb1d800e85',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:49Z',
  //                 lastModifiedTime: '2019-06-24T12:38:49Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross F/F/F/F 22-22-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:49Z',
  //                 lastModifiedTime: '2019-06-24T12:38:49Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 42.5,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 42.5,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 22,
  //                 Diameter2Description: '22',
  //                 Length2: 16,
  //                 ExternalLength2: 24,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 22,
  //                 Diameter1Description: '22',
  //                 Length1: 16,
  //                 ExternalLength1: 24,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343334849',
  //                 ManufacturerArtNo: '1241802215',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'FFFF',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'a12c7bb1-33e5-4c7c-a37a-baeb1d800e85_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/a12c7bb1-33e5-4c7c-a37a-baeb1d800e85/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/a12c7bb1-33e5-4c7c-a37a-baeb1d800e85/ModelGeometryTrimBim',
  //               etag: '1566563720'
  //             }
  //           }
  //         },
  //         {
  //           id: 'c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:49Z',
  //                 lastModifiedTime: '2019-06-24T12:38:49Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross Distributor F/F/F/F 22-22-18-18',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:49Z',
  //                 lastModifiedTime: '2019-06-24T12:38:49Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 18,
  //                 Diameter4Description: '18',
  //                 Length4: 16,
  //                 ExternalLength4: 20,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 18,
  //                 Diameter3Description: '18',
  //                 Length3: 16,
  //                 ExternalLength3: 20,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 22,
  //                 Diameter2Description: '22',
  //                 Length2: 16,
  //                 ExternalLength2: 24,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 22,
  //                 Diameter1Description: '22',
  //                 Length1: 16,
  //                 ExternalLength1: 24,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343411021',
  //                 ManufacturerArtNo: '1241812218.1',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross Distributor F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'Cross Distributor',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78/ModelGeometryTrimBim',
  //               etag: '1566563721'
  //             }
  //           }
  //         },
  //         {
  //           id: '18b98f3f-5953-44fb-9acc-2f0236d64966',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:49Z',
  //                 lastModifiedTime: '2019-06-24T12:38:49Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross F/F/F/F 15-15-12-12',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:49Z',
  //                 lastModifiedTime: '2019-06-24T12:38:49Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 12,
  //                 Diameter4Description: '12',
  //                 Length4: 42.5,
  //                 ExternalLength4: 16,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 12,
  //                 Diameter3Description: '12',
  //                 Length3: 42.5,
  //                 ExternalLength3: 16,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 15,
  //                 Diameter2Description: '15',
  //                 Length2: 17,
  //                 ExternalLength2: 18,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 15,
  //                 Diameter1Description: '15',
  //                 Length1: 17,
  //                 ExternalLength1: 18,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343334801',
  //                 ManufacturerArtNo: '1241801512',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'FFFF',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 '18b98f3f-5953-44fb-9acc-2f0236d64966_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/18b98f3f-5953-44fb-9acc-2f0236d64966/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/18b98f3f-5953-44fb-9acc-2f0236d64966/ModelGeometryTrimBim',
  //               etag: '1566563721'
  //             }
  //           }
  //         }
  //       ]
  //     ],
  //     [[], [], {}, {}, []],
  //     [
  //       [
  //         {
  //           property: 'Type',
  //           selectedValue: {
  //             value: 'Cross Distributor F/F/F/F',
  //             displayValue: 'Cross Distributor F/F/F/F',
  //             measureUnit: MeasureUnit.none,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         },
  //         {
  //           property: 'Diameter2Description',
  //           selectedValue: {
  //             value: '22',
  //             displayValue: '22',
  //             measureUnit: MeasureUnit.none,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         },
  //         {
  //           property: 'Diameter3Description',
  //           selectedValue: {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: MeasureUnit.none,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         }
  //       ],
  //       ['Type', 'Diameter2Description', 'Diameter3Description'],
  //       {
  //         Type: [
  //           {
  //             value: 'Cross Distributor F/F/F/F',
  //             displayValue: 'Cross Distributor F/F/F/F',
  //             measureUnit: 0,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: 'Cross F/F/F/F',
  //             displayValue: 'Cross F/F/F/F',
  //             measureUnit: 0,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter1Description: [
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '22',
  //             displayValue: '22',
  //             measureUnit: 0,
  //             sortingValue: 22,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '28',
  //             displayValue: '28',
  //             measureUnit: 0,
  //             sortingValue: 28,
  //             disabled: true,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter2Description: [
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '22',
  //             displayValue: '22',
  //             measureUnit: 0,
  //             sortingValue: 22,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '28',
  //             displayValue: '28',
  //             measureUnit: 0,
  //             sortingValue: 28,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter3Description: [
  //           {
  //             value: '12',
  //             displayValue: '12',
  //             measureUnit: 0,
  //             sortingValue: 12,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter4Description: [
  //           {
  //             value: '12',
  //             displayValue: '12',
  //             measureUnit: 0,
  //             sortingValue: 12,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ]
  //       },
  //       {
  //         Type: [
  //           {
  //             value: 'Cross Distributor F/F/F/F',
  //             displayValue: 'Cross Distributor F/F/F/F',
  //             measureUnit: 0,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: 'Cross F/F/F/F',
  //             displayValue: 'Cross F/F/F/F',
  //             measureUnit: 0,
  //             disabled: true,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter1Description: [
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '22',
  //             displayValue: '22',
  //             measureUnit: 0,
  //             sortingValue: 22,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '28',
  //             displayValue: '28',
  //             measureUnit: 0,
  //             sortingValue: 28,
  //             disabled: true,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter2Description: [
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '22',
  //             displayValue: '22',
  //             measureUnit: 0,
  //             sortingValue: 22,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '28',
  //             displayValue: '28',
  //             measureUnit: 0,
  //             sortingValue: 28,
  //             disabled: true,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter3Description: [
  //           {
  //             value: '12',
  //             displayValue: '12',
  //             measureUnit: 0,
  //             sortingValue: 12,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: false,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ],
  //         Diameter4Description: [
  //           {
  //             value: '12',
  //             displayValue: '12',
  //             measureUnit: 0,
  //             sortingValue: 12,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '15',
  //             displayValue: '15',
  //             measureUnit: 0,
  //             sortingValue: 15,
  //             disabled: true,
  //             softSelected: false
  //           },
  //           {
  //             value: '18',
  //             displayValue: '18',
  //             measureUnit: 0,
  //             sortingValue: 18,
  //             disabled: false,
  //             softSelected: false
  //           }
  //         ]
  //       },
  //       [
  //         {
  //           id: 'e9974939-be09-4eac-a9d2-7c7c16e07c90',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:46Z',
  //                 lastModifiedTime: '2019-06-24T12:38:46Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross Distributor F/F/F/F 18-18-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:46Z',
  //                 lastModifiedTime: '2019-06-24T12:38:46Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 16,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 16,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 18,
  //                 Diameter2Description: '18',
  //                 Length2: 16,
  //                 ExternalLength2: 20,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 18,
  //                 Diameter1Description: '18',
  //                 Length1: 16,
  //                 ExternalLength1: 20,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343412431',
  //                 ManufacturerArtNo: '1241811815.1',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross Distributor F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'Cross Distributor',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'e9974939-be09-4eac-a9d2-7c7c16e07c90_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/e9974939-be09-4eac-a9d2-7c7c16e07c90/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/e9974939-be09-4eac-a9d2-7c7c16e07c90/ModelGeometryTrimBim',
  //               etag: '1566563719'
  //             }
  //           }
  //         },
  //         {
  //           id: 'd75a6747-d16f-4b79-ab0a-28d1ca9d1fad',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross F/F/F/F 18-18-12-12',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 12,
  //                 Diameter4Description: '12',
  //                 Length4: 42.5,
  //                 ExternalLength4: 16,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 12,
  //                 Diameter3Description: '12',
  //                 Length3: 42.5,
  //                 ExternalLength3: 16,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 18,
  //                 Diameter2Description: '18',
  //                 Length2: 17,
  //                 ExternalLength2: 20,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 18,
  //                 Diameter1Description: '18',
  //                 Length1: 17,
  //                 ExternalLength1: 20,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343334818',
  //                 ManufacturerArtNo: '1241801812',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'FFFF',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'd75a6747-d16f-4b79-ab0a-28d1ca9d1fad_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/d75a6747-d16f-4b79-ab0a-28d1ca9d1fad/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/d75a6747-d16f-4b79-ab0a-28d1ca9d1fad/ModelGeometryTrimBim',
  //               etag: '1566563719'
  //             }
  //           }
  //         },
  //         {
  //           id: '45c608cb-29d1-4322-8901-4b69dc538b4b',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross F/F/F/F 22-22-12-12',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 12,
  //                 Diameter4Description: '12',
  //                 Length4: 42.5,
  //                 ExternalLength4: 16,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 12,
  //                 Diameter3Description: '12',
  //                 Length3: 42.5,
  //                 ExternalLength3: 16,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 22,
  //                 Diameter2Description: '22',
  //                 Length2: 11,
  //                 ExternalLength2: 24,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 22,
  //                 Diameter1Description: '22',
  //                 Length1: 11,
  //                 ExternalLength1: 24,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343334832',
  //                 ManufacturerArtNo: '1241802212',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'FFFF',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 '45c608cb-29d1-4322-8901-4b69dc538b4b_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/45c608cb-29d1-4322-8901-4b69dc538b4b/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/45c608cb-29d1-4322-8901-4b69dc538b4b/ModelGeometryTrimBim',
  //               etag: '1566563719'
  //             }
  //           }
  //         },
  //         {
  //           id: 'fd689278-756f-4ad1-b54e-fb915a3c5b7b',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross Distributor F/F/F/F 15-15-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 16,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 16,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 15,
  //                 Diameter2Description: '15',
  //                 Length2: 16,
  //                 ExternalLength2: 18,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 15,
  //                 Diameter1Description: '15',
  //                 Length1: 16,
  //                 ExternalLength1: 18,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343412424',
  //                 ManufacturerArtNo: '12418115.1',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross Distributor F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'Cross Distributor',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'fd689278-756f-4ad1-b54e-fb915a3c5b7b_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/fd689278-756f-4ad1-b54e-fb915a3c5b7b/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/fd689278-756f-4ad1-b54e-fb915a3c5b7b/ModelGeometryTrimBim',
  //               etag: '1566563719'
  //             }
  //           }
  //         },
  //         {
  //           id: '2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross F/F/F/F 18-18-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 42.5,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 42.5,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 18,
  //                 Diameter2Description: '18',
  //                 Length2: 16,
  //                 ExternalLength2: 20,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 18,
  //                 Diameter1Description: '18',
  //                 Length1: 16,
  //                 ExternalLength1: 20,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343334825',
  //                 ManufacturerArtNo: '1241801815',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'FFFF',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 '2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b/ModelGeometryTrimBim',
  //               etag: '1566563720'
  //             }
  //           }
  //         },
  //         {
  //           id: 'd4ff3c35-d0f8-401e-9833-9020366c0d5f',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross Distributor F/F/F/F 22-22-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:47Z',
  //                 lastModifiedTime: '2019-06-24T12:38:47Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 16,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 16,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 22,
  //                 Diameter2Description: '22',
  //                 Length2: 16,
  //                 ExternalLength2: 24,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 22,
  //                 Diameter1Description: '22',
  //                 Length1: 16,
  //                 ExternalLength1: 24,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343412448',
  //                 ManufacturerArtNo: '1241812215.1',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross Distributor F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'Cross Distributor',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'd4ff3c35-d0f8-401e-9833-9020366c0d5f_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/d4ff3c35-d0f8-401e-9833-9020366c0d5f/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/d4ff3c35-d0f8-401e-9833-9020366c0d5f/ModelGeometryTrimBim',
  //               etag: '1566563720'
  //             }
  //           }
  //         },
  //         {
  //           id: 'f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross Distributor F/F/F/F 28-28-18-18',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 18,
  //                 Diameter4Description: '18',
  //                 Length4: 16,
  //                 ExternalLength4: 20,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 18,
  //                 Diameter3Description: '18',
  //                 Length3: 16,
  //                 ExternalLength3: 20,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Length2: 19,
  //                 ExternalLength2: 27,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 28,
  //                 Diameter1Description: '28',
  //                 Length1: 19,
  //                 ExternalLength1: 27,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343412462',
  //                 ManufacturerArtNo: '1241812818.1',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross Distributor F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'Cross Distributor',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e/ModelGeometryTrimBim',
  //               etag: '1566563720'
  //             }
  //           }
  //         },
  //         {
  //           id: 'aa60a0f5-379a-40b6-8beb-3b9f826a03f1',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross F/F/F/F 15-15-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 42.5,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 42.5,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 15,
  //                 Diameter2Description: '15',
  //                 Length2: 18,
  //                 ExternalLength2: 18,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 15,
  //                 Diameter1Description: '15',
  //                 Length1: 18,
  //                 ExternalLength1: 18,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343334795',
  //                 ManufacturerArtNo: '12418015',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'FFFF',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'aa60a0f5-379a-40b6-8beb-3b9f826a03f1_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/aa60a0f5-379a-40b6-8beb-3b9f826a03f1/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/aa60a0f5-379a-40b6-8beb-3b9f826a03f1/ModelGeometryTrimBim',
  //               etag: '1566563720'
  //             }
  //           }
  //         },
  //         {
  //           id: '82929670-4e5d-407b-8e1f-adbaffed5552',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross Distributor F/F/F/F 28-28-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:48Z',
  //                 lastModifiedTime: '2019-06-24T12:38:48Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 16,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 16,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 28,
  //                 Diameter2Description: '28',
  //                 Length2: 19,
  //                 ExternalLength2: 27,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 28,
  //                 Diameter1Description: '28',
  //                 Length1: 19,
  //                 ExternalLength1: 27,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343412455',
  //                 ManufacturerArtNo: '1241812815.1',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross Distributor F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'Cross Distributor',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 '82929670-4e5d-407b-8e1f-adbaffed5552_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/82929670-4e5d-407b-8e1f-adbaffed5552/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/82929670-4e5d-407b-8e1f-adbaffed5552/ModelGeometryTrimBim',
  //               etag: '1566563720'
  //             }
  //           }
  //         },
  //         {
  //           id: 'a12c7bb1-33e5-4c7c-a37a-baeb1d800e85',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:49Z',
  //                 lastModifiedTime: '2019-06-24T12:38:49Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross F/F/F/F 22-22-15-15',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:49Z',
  //                 lastModifiedTime: '2019-06-24T12:38:49Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 15,
  //                 Diameter4Description: '15',
  //                 Length4: 42.5,
  //                 ExternalLength4: 18,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 15,
  //                 Diameter3Description: '15',
  //                 Length3: 42.5,
  //                 ExternalLength3: 18,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 22,
  //                 Diameter2Description: '22',
  //                 Length2: 16,
  //                 ExternalLength2: 24,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 22,
  //                 Diameter1Description: '22',
  //                 Length1: 16,
  //                 ExternalLength1: 24,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343334849',
  //                 ManufacturerArtNo: '1241802215',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'FFFF',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'a12c7bb1-33e5-4c7c-a37a-baeb1d800e85_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/a12c7bb1-33e5-4c7c-a37a-baeb1d800e85/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/a12c7bb1-33e5-4c7c-a37a-baeb1d800e85/ModelGeometryTrimBim',
  //               etag: '1566563720'
  //             }
  //           }
  //         },
  //         {
  //           id: 'c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:49Z',
  //                 lastModifiedTime: '2019-06-24T12:38:49Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross Distributor F/F/F/F 22-22-18-18',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:49Z',
  //                 lastModifiedTime: '2019-06-24T12:38:49Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 18,
  //                 Diameter4Description: '18',
  //                 Length4: 16,
  //                 ExternalLength4: 20,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 18,
  //                 Diameter3Description: '18',
  //                 Length3: 16,
  //                 ExternalLength3: 20,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 22,
  //                 Diameter2Description: '22',
  //                 Length2: 16,
  //                 ExternalLength2: 24,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 22,
  //                 Diameter1Description: '22',
  //                 Length1: 16,
  //                 ExternalLength1: 24,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343411021',
  //                 ManufacturerArtNo: '1241812218.1',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross Distributor F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'Cross Distributor',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 'c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78/ModelGeometryTrimBim',
  //               etag: '1566563721'
  //             }
  //           }
  //         },
  //         {
  //           id: '18b98f3f-5953-44fb-9acc-2f0236d64966',
  //           attributeSets: {
  //             item: {
  //               metadata: {
  //                 typeName: 'StabiComponent',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:49Z',
  //                 lastModifiedTime: '2019-06-24T12:38:49Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 name: 'Cross F/F/F/F 15-15-12-12',
  //                 manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
  //                 productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
  //                 sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
  //                 usage: 'Piping',
  //                 category: 'DOUBLETEE',
  //                 subcategory: 'STANDARD'
  //               }
  //             },
  //             catalogArticle: {
  //               metadata: {
  //                 typeName: 'CatalogCircularDoubleTee',
  //                 typeVersion: '1.0',
  //                 version: 1,
  //                 creationTime: '2019-06-24T12:38:49Z',
  //                 lastModifiedTime: '2019-06-24T12:38:49Z',
  //                 state: 'Valid'
  //               },
  //               data: {
  //                 Angle3: 90,
  //                 Angle4: -90,
  //                 ZAngle3: 0,
  //                 ZAngle4: 0,
  //                 ConnectionType4: 32,
  //                 Diameter4: 12,
  //                 Diameter4Description: '12',
  //                 Length4: 42.5,
  //                 ExternalLength4: 16,
  //                 OuterDiameter4: 0,
  //                 OuterDiameterLength4: 0,
  //                 ConnectionType3: 32,
  //                 Diameter3: 12,
  //                 Diameter3Description: '12',
  //                 Length3: 42.5,
  //                 ExternalLength3: 16,
  //                 OuterDiameter3: 0,
  //                 OuterDiameterLength3: 0,
  //                 ConnectionType2: 32,
  //                 Diameter2: 15,
  //                 Diameter2Description: '15',
  //                 Length2: 17,
  //                 ExternalLength2: 18,
  //                 OuterDiameter2: 0,
  //                 OuterDiameterLength2: 0,
  //                 ConnectionType1: 32,
  //                 Diameter1: 15,
  //                 Diameter1Description: '15',
  //                 Length1: 17,
  //                 ExternalLength1: 18,
  //                 OuterDiameter1: 0,
  //                 OuterDiameterLength1: 0,
  //                 BodyOuterDiameter: 0,
  //                 InsulationThickness: 0,
  //                 ArticleProviderName: 'SANHA GmbH & Co. KG',
  //                 GTIN: '4021343334801',
  //                 ManufacturerArtNo: '1241801512',
  //                 ManufacturerUrl:
  //                   'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
  //                 Runner: 0,
  //                 Source: 0,
  //                 Subcategory: 'STANDARD',
  //                 Type: 'Cross F/F/F/F',
  //                 Language: 'EN-EN',
  //                 ProductSeries: 'FFFF',
  //                 NormId: 0
  //               }
  //             }
  //           },
  //           binaries: {
  //             ModelGeometryTrimBim: {
  //               type: 'TrimBim geometry',
  //               description:
  //                 'TrimBim geometry generated with Stabiplan Content',
  //               fileName:
  //                 '18b98f3f-5953-44fb-9acc-2f0236d64966_ModelGeometryTrimBim.trb8',
  //               mimeType: 'application/octet-stream',
  //               url:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/18b98f3f-5953-44fb-9acc-2f0236d64966/ModelGeometryTrimBim',
  //               permanentUrl:
  //                 'https://topaz-stg.mepdevops.com/v1.0/binaries/18b98f3f-5953-44fb-9acc-2f0236d64966/ModelGeometryTrimBim',
  //               etag: '1566563721'
  //             }
  //           }
  //         }
  //       ]
  //     ]
  //   )
  //   .it(
  //     'test filterSelectedColumns',
  //     (
  //       selectedItems,
  //       selectedColumns,
  //       selectableProperties,
  //       expectedSelectableProperties,
  //       dataLists
  //     ) => {
  //       component.selectedItems = selectedItems;
  //       component.selectedProperties = selectedColumns;
  //       component.selectableProperties = selectableProperties;
  //       component.dataLists = dataLists;

  //       (component as any).filterSelectedColumns();

  //       expect(component.selectableProperties).toEqual(
  //         expectedSelectableProperties
  //       );
  //     }
  //   );
});
