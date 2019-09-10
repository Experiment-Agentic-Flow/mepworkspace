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

import { UtilsService } from 'libs/es/util/src/lib/utils-service';
import { SharedLoadingScreenModule } from 'libs/shared/loading-screen/src/lib/shared-loading-screen.module';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import {
  MeasureUnit,
  SelectableItem
} from '@contentselectorworkspacenew/es/util';
import { Property } from 'libs/shared/data-access-msds/src/lib/models/property';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';

fdescribe('PropertiesTableComponent', () => {
  let component: PropertiesTableComponent;
  let fixture: ComponentFixture<PropertiesTableComponent>;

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
  });

  afterEach(() => {
    jasmine.clock().uninstall();
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('test select/deselect event', () => {
    spyOn(component as any, 'selectDeselectElement');
    const event = {
      itemData: itemMock
    };
    const prop: Property = { propertyName: 'Type' };
    const propertyIndex = 1;
    (component as any).selectDeselectEvent(event, prop, propertyIndex);
    expect((component as any).selectDeselectElement).toHaveBeenCalledWith(
      event.itemData,
      prop.propertyName,
      propertyIndex
    );
  });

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
      [{ ['Type']: ['TypeTest1', 'TypeTest2'] }, 'Type', false],
      [{ ['Type']: ['TypeTest1', 'TypeTest2'] }, 'Diameter', true]
    )
    .it(
      'test if no productline is selected',
      (selectableProps, propName, expectedResult) => {
        component.selectableProperties = selectableProps;
        spyOn(component, 'noSelectedProductLine').and.callThrough();
        const result = component.noSelectedProductLine(propName);
        expect(component.noSelectedProductLine).toHaveBeenCalled();
        expect(result).toEqual(expectedResult);
      }
    );

  it('test TextBox value changed event', () => {
    spyOn(component, 'onTxtBoxChange').and.callThrough();
    component.isDeselection = true;
    const event = { event: { value: 'FlexPipe' } };
    const prop = 'Type';

    component.onTxtBoxChange(event, prop);

    expect(component.isDeselection).toEqual(false);
  });

  //   using
  //     .cases(
  //       [
  //         1,
  //         [{ displayValue: 'DN 10', value: 'DN10', measureUnit: MeasureUnit.DN }]
  //       ],
  //       [
  //         0,
  //         [
  //           { displayValue: 'DN 10', value: 'DN10', measureUnit: MeasureUnit.DN },
  //           { displayValue: 'DN 11', value: 'DN11', measureUnit: MeasureUnit.DN }
  //         ]
  //       ],
  //       [
  //         1,
  //         [
  //           { displayValue: 'DN 10', value: 'DN10', measureUnit: MeasureUnit.DN },
  //           { displayValue: 'DN 11', value: 'DN11', measureUnit: MeasureUnit.DN }
  //         ]
  //       ]
  //     )
  // .it('test try to select on TextBox', (expectedCallTimes, listItems) => {
  //   component.isDeselection = !expectedCallTimes;
  //   spyOn(component, 'trySelectOnTextBox').and.callThrough();
  //   spyOn(component as any, 'hasOneItemLeft').and.returnValue(
  //     listItems.length === 1
  //   );
  //   spyOn(component as any, 'getListComponent').and.returnValue({
  //     selectedItems: undefined,
  //     items: listItems
  //   });
  //   const index = 0;
  //   const propertyName = 'Diameter';
  //   component.isDeselection = false;

  //   component.trySelectOnTextBox(propertyName, index);
  //   jasmine.clock().tick(200);

  //   expect((component as any).getListComponent).toHaveBeenCalledTimes(
  //     expectedCallTimes
  //   );
  //   expect((component as any).hasOneItemLeft).toHaveBeenCalledTimes(
  //     expectedCallTimes
  //   );
  // });

  using
    .cases(
      [
        [
          {
            displayValue: 'DN 10',
            value: 'DN10',
            measureUnit: MeasureUnit.DN
          },
          {
            displayValue: 'DN 11',
            value: 'DN11',
            measureUnit: MeasureUnit.DN
          }
        ],
        false
      ],
      [
        [
          {
            displayValue: 'DN 11',
            value: 'DN11',
            measureUnit: MeasureUnit.DN
          }
        ],
        true
      ],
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

  using
    .cases(
      [{ event: { type: 'keyup' }, value: 'Flex Pipe' }],
      [{ event: { type: 'keydown' }, value: 'Flex Pipe' }]
    )
    .it('test if selection is removed', event => {
      spyOn(component as any, 'selectDeselectElement');
      spyOn(component as any, 'passFocus');
      (component as any).selectedItems = [
        {
          property: 'Type',
          selectedValue: {
            value: 'Flex Pipe',
            searchValue: 'Flex Pipe',
            disabled: false,
            softSelected: false,
            measureUnit: MeasureUnit.none
          }
        }
      ];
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
      [
        {
          event: { keyCode: 38 },
          element: { nextElementSibling: { focus: () => {} } }
        },
        1
      ],
      [
        {
          event: { keyCode: 40 },
          element: { nextElementSibling: { focus: () => {} } }
        },
        1
      ],
      [
        {
          event: { keyCode: undefined },
          element: { nextElementSibling: { focus: () => {} } }
        },
        0
      ]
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

      const result = component.noResultsDisplayed(0);

      expect(result).toEqual(expectedResult);
    });

  using
    .cases(
      [true, undefined, 1],
      [true, { selectedItems: [{ test: 'test' }] }, 1],
      [false, undefined, 0]
    )
    .it(
      'test Visual Deselect',
      (isDeselection, itemsFromAprop, getListComponentCalledTimes) => {
        component.isDeselection = isDeselection;
        spyOn(component as any, 'getListComponent').and.returnValue(
          itemsFromAprop
        );

        component.visualDeselect(0);

        expect((component as any).getListComponent).toHaveBeenCalledTimes(
          getListComponentCalledTimes
        );
      }
    );

  using
    .cases(
      [null, 0, undefined, undefined, {}],
      [{ value: undefined }, 0, undefined, undefined, {}],
      [{ value: '-' }, 0, undefined, undefined, {}],
      [
        {
          value: 'Test',
          searchValue: 'Test',
          measureUnit: MeasureUnit.none,
          disabled: false,
          softSelected: false
        },
        1,
        'Test',
        'Type',
        ''
      ]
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
          console.log(expectedSearchValuesMap);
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
    component.selectableProperties = {
      Type: [
        {
          value: '12',
          displayValue: '12',
          measureUnit: MeasureUnit.none,
          disabled: true,
          softSelected: false
        },
        {
          value: '14',
          displayValue: '14',
          measureUnit: MeasureUnit.none,
          disabled: false,
          softSelected: true
        }
      ],
      Diameter: [
        {
          value: '12',
          displayValue: '12',
          measureUnit: MeasureUnit.none,
          disabled: false,
          softSelected: false
        },
        {
          value: '16',
          displayValue: '16',
          measureUnit: MeasureUnit.none,
          disabled: true,
          softSelected: false
        }
      ]
    };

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
        [
          {
            selectedValue: {
              value: '12',
              displayValue: '12',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.DN
            },
            property: 'Type'
          },
          {
            selectedValue: {
              value: '12',
              displayValue: '12',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.DN
            },
            property: 'Diameter1'
          }
        ],
        [
          {
            selectedValue: {
              value: '12',
              displayValue: '12',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.DN
            },
            property: 'Type'
          }
        ],
        true,
        ['Type'],
        ['Diameter1', 'Diameter2']
      ],
      [
        [
          {
            selectedValue: {
              value: '12',
              displayValue: '12',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.DN
            },
            property: 'Type'
          }
        ],
        [
          {
            selectedValue: {
              value: '12',
              displayValue: '12',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.DN
            },
            property: 'Type'
          },
          {
            selectedValue: {
              value: '12',
              displayValue: '12',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.DN
            },
            property: 'Diameter1'
          }
        ],
        false,
        ['Type', 'Diameter1'],
        ['Diameter2']
      ],
      [
        [
          {
            selectedValue: {
              value: '16',
              displayValue: '16',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.DN
            },
            property: 'Diameter1'
          }
        ],
        [
          {
            selectedValue: {
              value: '12',
              displayValue: '12',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.DN
            },
            property: 'Diameter1'
          }
        ],
        false,
        ['Diameter1'],
        ['Type', 'Diameter2']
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
        {
          ['Type']: [
            {
              displayValue: '12',
              value: '12',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '14',
              value: '14',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '14',
              value: '14',
              disabled: true,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '16',
              value: '16',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            }
          ],
          ['Diameter1']: [
            {
              displayValue: '12',
              value: '12',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '14',
              value: '14',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '14',
              value: '14',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '16',
              value: '16',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            }
          ],
          ['Diameter2']: [
            {
              displayValue: '12',
              value: '12',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '14',
              value: '14',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '14',
              value: '14',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '16',
              value: '16',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            }
          ]
        },
        'testTrimbleId'
      ],
      [
        ['Type'],
        {
          ['Type']: [
            {
              displayValue: '12',
              value: '12',
              disabled: true,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '14',
              value: '14',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '14',
              value: '14',
              disabled: true,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '16',
              value: '16',
              disabled: true,
              softSelected: false,
              measureUnit: MeasureUnit.none
            }
          ],
          ['Diameter1']: [
            {
              displayValue: '12',
              value: '12',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '14',
              value: '14',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '14',
              value: '14',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '16',
              value: '16',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            }
          ],
          ['Diameter2']: [
            {
              displayValue: '12',
              value: '12',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '14',
              value: '14',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '14',
              value: '14',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '16',
              value: '16',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            }
          ]
        },
        'testTrimbleId'
      ],
      [
        ['Diameter1', 'Diameter2'],
        {
          ['Type']: [
            {
              displayValue: '12',
              value: '12',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '14',
              value: '14',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '14',
              value: '14',
              disabled: true,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '16',
              value: '16',
              disabled: true,
              softSelected: false,
              measureUnit: MeasureUnit.none
            }
          ],
          ['Diameter1']: [
            {
              displayValue: '12',
              value: '12',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '14',
              value: '14',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '14',
              value: '14',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '16',
              value: '16',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            }
          ],
          ['Diameter2']: [
            {
              displayValue: '12',
              value: '12',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '14',
              value: '14',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '14',
              value: '14',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '16',
              value: '16',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            }
          ]
        },
        ''
      ],
      [
        ['Diameter1', 'Diameter2'],
        {
          ['Type']: [
            {
              displayValue: '-',
              value: '-',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            }
          ],
          ['Diameter1']: [
            {
              displayValue: '12',
              value: '12',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '14',
              value: '14',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '14',
              value: '14',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '16',
              value: '16',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            }
          ],
          ['Diameter2']: [
            {
              displayValue: '12',
              value: '12',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '14',
              value: '14',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '14',
              value: '14',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            },
            {
              displayValue: '16',
              value: '16',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            }
          ]
        },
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
        [
          {
            property: 'Type',
            selectedValue: {
              value: 'Cover',
              displayValue: 'Cover',
              disabled: false,
              softSelected: true,
              measureUnit: MeasureUnit.none
            }
          }
        ],
        [
          {
            property: 'Diameter1Description',
            selectedValue: {
              value: '89',
              displayValue: '89',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            }
          }
        ],
        [
          {
            id: 'cbc06150-3e39-43f2-b3bf-bb90dacf8f26',
            attributeSets: {
              item: {
                metadata: {
                  typeName: 'StabiComponent',
                  typeVersion: '1.0',
                  version: 1,
                  creationTime: '2019-06-06T12:02:07Z',
                  lastModifiedTime: '2019-06-06T12:02:07Z',
                  state: 'Valid'
                },
                data: {
                  name: 'Cover 16',
                  manufacturer: 'ad53b956-e402-4287-88a6-fd3e39f28e9c',
                  productLine: 'aaff56db-106d-4449-9b97-4131d94db27c',
                  sheet: '2c7372f9-f058-4e82-8185-2d1db782bfd2',
                  usage: 'Piping',
                  category: 'ENDPIECE',
                  subcategory: 'ROUNDED'
                }
              },
              catalogArticle: {
                metadata: {
                  typeName: 'CatalogCircularEndPieceCover',
                  typeVersion: '1.0',
                  version: 1,
                  creationTime: '2019-06-06T12:02:07Z',
                  lastModifiedTime: '2019-06-06T12:02:07Z',
                  state: 'Valid'
                },
                data: {
                  Diameter1Description: '16',
                  Diameter1: 16,
                  Length2: 15,
                  Length3: 0,
                  ConnectionType1: 15,
                  Length1: 0,
                  ExternalLength1: 11,
                  OuterDiameter1: 0,
                  OuterDiameterLength1: 0,
                  BodyOuterDiameter: 0,
                  InsulationThickness: 0,
                  ArticleProviderName: 'Unspecified',
                  Runner: 0,
                  Source: 0,
                  Subcategory: 'ROUNDED',
                  Type: 'Cover',
                  Language: 'EN-EN',
                  ProductSeries: '1M',
                  NormId: 0
                }
              }
            },
            binaries: {
              ModelGeometryTrimBim: {
                type: 'TrimBim geometry',
                description:
                  'TrimBim geometry generated with Stabiplan Content',
                fileName:
                  'cbc06150-3e39-43f2-b3bf-bb90dacf8f26_ModelGeometryTrimBim.trb8',
                mimeType: 'application/octet-stream',
                url:
                  'https://topaz-stg.mepdevops.com/v1.0/binaries/cbc06150-3e39-43f2-b3bf-bb90dacf8f26/ModelGeometryTrimBim',
                permanentUrl:
                  'https://topaz-stg.mepdevops.com/v1.0/binaries/cbc06150-3e39-43f2-b3bf-bb90dacf8f26/ModelGeometryTrimBim',
                etag: '1567432694'
              }
            }
          },
          {
            id: '46365c0c-9c48-49c4-a3d2-6db6165399a9',
            attributeSets: {
              item: {
                metadata: {
                  typeName: 'StabiComponent',
                  typeVersion: '1.0',
                  version: 1,
                  creationTime: '2019-06-06T12:02:14Z',
                  lastModifiedTime: '2019-06-06T12:02:14Z',
                  state: 'Valid'
                },
                data: {
                  name: 'Cover 89',
                  manufacturer: 'ad53b956-e402-4287-88a6-fd3e39f28e9c',
                  productLine: 'aaff56db-106d-4449-9b97-4131d94db27c',
                  sheet: '2c7372f9-f058-4e82-8185-2d1db782bfd2',
                  usage: 'Piping',
                  category: 'ENDPIECE',
                  subcategory: 'ROUNDED'
                }
              },
              catalogArticle: {
                metadata: {
                  typeName: 'CatalogCircularEndPieceCover',
                  typeVersion: '1.0',
                  version: 1,
                  creationTime: '2019-06-06T12:02:14Z',
                  lastModifiedTime: '2019-06-06T12:02:14Z',
                  state: 'Valid'
                },
                data: {
                  Diameter1Description: '89',
                  Diameter1: 89,
                  Length2: 39,
                  Length3: 0,
                  ConnectionType1: 15,
                  Length1: 0,
                  ExternalLength1: 38,
                  OuterDiameter1: 0,
                  OuterDiameterLength1: 0,
                  BodyOuterDiameter: 0,
                  InsulationThickness: 0,
                  ArticleProviderName: 'Unspecified',
                  Runner: 0,
                  Source: 0,
                  Subcategory: 'ROUNDED',
                  Type: 'Cover',
                  Language: 'EN-EN',
                  ProductSeries: '1M',
                  NormId: 0
                }
              }
            },
            binaries: {
              ModelGeometryTrimBim: {
                type: 'TrimBim geometry',
                description:
                  'TrimBim geometry generated with Stabiplan Content',
                fileName:
                  '46365c0c-9c48-49c4-a3d2-6db6165399a9_ModelGeometryTrimBim.trb8',
                mimeType: 'application/octet-stream',
                url:
                  'https://topaz-stg.mepdevops.com/v1.0/binaries/46365c0c-9c48-49c4-a3d2-6db6165399a9/ModelGeometryTrimBim',
                permanentUrl:
                  'https://topaz-stg.mepdevops.com/v1.0/binaries/46365c0c-9c48-49c4-a3d2-6db6165399a9/ModelGeometryTrimBim',
                etag: '1567432698'
              }
            }
          },
          {
            id: 'e97a986e-9977-4c9c-806c-d36a1a949afe',
            attributeSets: {
              item: {
                metadata: {
                  typeName: 'StabiComponent',
                  typeVersion: '1.0',
                  version: 1,
                  creationTime: '2019-06-06T12:02:24Z',
                  lastModifiedTime: '2019-06-06T12:02:24Z',
                  state: 'Valid'
                },
                data: {
                  name: 'Cover 52',
                  manufacturer: 'ad53b956-e402-4287-88a6-fd3e39f28e9c',
                  productLine: 'aaff56db-106d-4449-9b97-4131d94db27c',
                  sheet: '2c7372f9-f058-4e82-8185-2d1db782bfd2',
                  usage: 'Piping',
                  category: 'ENDPIECE',
                  subcategory: 'ROUNDED'
                }
              },
              catalogArticle: {
                metadata: {
                  typeName: 'CatalogCircularEndPieceCover',
                  typeVersion: '1.0',
                  version: 1,
                  creationTime: '2019-06-06T12:02:24Z',
                  lastModifiedTime: '2019-06-06T12:02:24Z',
                  state: 'Valid'
                },
                data: {
                  Diameter1Description: '52',
                  Diameter1: 52,
                  Length2: 14,
                  Length3: 0,
                  ConnectionType1: 15,
                  Length1: 0,
                  ExternalLength1: 32,
                  OuterDiameter1: 0,
                  OuterDiameterLength1: 0,
                  BodyOuterDiameter: 0,
                  InsulationThickness: 0,
                  ArticleProviderName: 'Unspecified',
                  Runner: 0,
                  Source: 0,
                  Subcategory: 'ROUNDED',
                  Type: 'Cover',
                  Language: 'EN-EN',
                  ProductSeries: '1M',
                  NormId: 0
                }
              }
            },
            binaries: {
              ModelGeometryTrimBim: {
                type: 'TrimBim geometry',
                description:
                  'TrimBim geometry generated with Stabiplan Content',
                fileName:
                  'e97a986e-9977-4c9c-806c-d36a1a949afe_ModelGeometryTrimBim.trb8',
                mimeType: 'application/octet-stream',
                url:
                  'https://topaz-stg.mepdevops.com/v1.0/binaries/e97a986e-9977-4c9c-806c-d36a1a949afe/ModelGeometryTrimBim',
                permanentUrl:
                  'https://topaz-stg.mepdevops.com/v1.0/binaries/e97a986e-9977-4c9c-806c-d36a1a949afe/ModelGeometryTrimBim',
                etag: '1567432703'
              }
            }
          }
        ],
        '46365c0c-9c48-49c4-a3d2-6db6165399a9'
      ],
      [
        [
          {
            property: 'Type',
            selectedValue: {
              value: 'Cover',
              displayValue: 'Cover',
              disabled: false,
              softSelected: true,
              measureUnit: MeasureUnit.none
            }
          }
        ],
        [
          {
            property: 'Diameter1Description',
            selectedValue: {
              value: '89',
              displayValue: '89',
              disabled: false,
              softSelected: false,
              measureUnit: MeasureUnit.none
            }
          }
        ],
        [
          {
            id: 'cbc06150-3e39-43f2-b3bf-bb90dacf8f26',
            attributeSets: {
              item: {
                metadata: {
                  typeName: 'StabiComponent',
                  typeVersion: '1.0',
                  version: 1,
                  creationTime: '2019-06-06T12:02:07Z',
                  lastModifiedTime: '2019-06-06T12:02:07Z',
                  state: 'Valid'
                },
                data: {
                  name: 'Cover 16',
                  manufacturer: 'ad53b956-e402-4287-88a6-fd3e39f28e9c',
                  productLine: 'aaff56db-106d-4449-9b97-4131d94db27c',
                  sheet: '2c7372f9-f058-4e82-8185-2d1db782bfd2',
                  usage: 'Piping',
                  category: 'ENDPIECE',
                  subcategory: 'ROUNDED'
                }
              },
              catalogArticle: {
                metadata: {
                  typeName: 'CatalogCircularEndPieceCover',
                  typeVersion: '1.0',
                  version: 1,
                  creationTime: '2019-06-06T12:02:07Z',
                  lastModifiedTime: '2019-06-06T12:02:07Z',
                  state: 'Valid'
                },
                data: {
                  Diameter1Description: '16',
                  Diameter1: 16,
                  Length2: 15,
                  Length3: 0,
                  ConnectionType1: 15,
                  Length1: 0,
                  ExternalLength1: 11,
                  OuterDiameter1: 0,
                  OuterDiameterLength1: 0,
                  BodyOuterDiameter: 0,
                  InsulationThickness: 0,
                  ArticleProviderName: 'Unspecified',
                  Runner: 0,
                  Source: 0,
                  Subcategory: 'ROUNDED',
                  Type: 'Cover',
                  Language: 'EN-EN',
                  ProductSeries: '1M',
                  NormId: 0
                }
              }
            },
            binaries: {
              ModelGeometryTrimBim: {
                type: 'TrimBim geometry',
                description:
                  'TrimBim geometry generated with Stabiplan Content',
                fileName:
                  'cbc06150-3e39-43f2-b3bf-bb90dacf8f26_ModelGeometryTrimBim.trb8',
                mimeType: 'application/octet-stream',
                url:
                  'https://topaz-stg.mepdevops.com/v1.0/binaries/cbc06150-3e39-43f2-b3bf-bb90dacf8f26/ModelGeometryTrimBim',
                permanentUrl:
                  'https://topaz-stg.mepdevops.com/v1.0/binaries/cbc06150-3e39-43f2-b3bf-bb90dacf8f26/ModelGeometryTrimBim',
                etag: '1567432694'
              }
            }
          },
          {
            attributeSets: {
              item: {
                metadata: {
                  typeName: 'StabiComponent',
                  typeVersion: '1.0',
                  version: 1,
                  creationTime: '2019-06-06T12:02:14Z',
                  lastModifiedTime: '2019-06-06T12:02:14Z',
                  state: 'Valid'
                },
                data: {
                  name: 'Cover 89',
                  manufacturer: 'ad53b956-e402-4287-88a6-fd3e39f28e9c',
                  productLine: 'aaff56db-106d-4449-9b97-4131d94db27c',
                  sheet: '2c7372f9-f058-4e82-8185-2d1db782bfd2',
                  usage: 'Piping',
                  category: 'ENDPIECE',
                  subcategory: 'ROUNDED'
                }
              },
              catalogArticle: {
                metadata: {
                  typeName: 'CatalogCircularEndPieceCover',
                  typeVersion: '1.0',
                  version: 1,
                  creationTime: '2019-06-06T12:02:14Z',
                  lastModifiedTime: '2019-06-06T12:02:14Z',
                  state: 'Valid'
                },
                data: {
                  Diameter1Description: '89',
                  Diameter1: 89,
                  Length2: 39,
                  Length3: 0,
                  ConnectionType1: 15,
                  Length1: 0,
                  ExternalLength1: 38,
                  OuterDiameter1: 0,
                  OuterDiameterLength1: 0,
                  BodyOuterDiameter: 0,
                  InsulationThickness: 0,
                  ArticleProviderName: 'Unspecified',
                  Runner: 0,
                  Source: 0,
                  Subcategory: 'ROUNDED',
                  Type: 'Cover',
                  Language: 'EN-EN',
                  ProductSeries: '1M',
                  NormId: 0
                }
              }
            },
            binaries: {
              ModelGeometryTrimBim: {
                type: 'TrimBim geometry',
                description:
                  'TrimBim geometry generated with Stabiplan Content',
                fileName:
                  '46365c0c-9c48-49c4-a3d2-6db6165399a9_ModelGeometryTrimBim.trb8',
                mimeType: 'application/octet-stream',
                url:
                  'https://topaz-stg.mepdevops.com/v1.0/binaries/46365c0c-9c48-49c4-a3d2-6db6165399a9/ModelGeometryTrimBim',
                permanentUrl:
                  'https://topaz-stg.mepdevops.com/v1.0/binaries/46365c0c-9c48-49c4-a3d2-6db6165399a9/ModelGeometryTrimBim',
                etag: '1567432698'
              }
            }
          },
          {
            id: 'e97a986e-9977-4c9c-806c-d36a1a949afe',
            attributeSets: {
              item: {
                metadata: {
                  typeName: 'StabiComponent',
                  typeVersion: '1.0',
                  version: 1,
                  creationTime: '2019-06-06T12:02:24Z',
                  lastModifiedTime: '2019-06-06T12:02:24Z',
                  state: 'Valid'
                },
                data: {
                  name: 'Cover 52',
                  manufacturer: 'ad53b956-e402-4287-88a6-fd3e39f28e9c',
                  productLine: 'aaff56db-106d-4449-9b97-4131d94db27c',
                  sheet: '2c7372f9-f058-4e82-8185-2d1db782bfd2',
                  usage: 'Piping',
                  category: 'ENDPIECE',
                  subcategory: 'ROUNDED'
                }
              },
              catalogArticle: {
                metadata: {
                  typeName: 'CatalogCircularEndPieceCover',
                  typeVersion: '1.0',
                  version: 1,
                  creationTime: '2019-06-06T12:02:24Z',
                  lastModifiedTime: '2019-06-06T12:02:24Z',
                  state: 'Valid'
                },
                data: {
                  Diameter1Description: '52',
                  Diameter1: 52,
                  Length2: 14,
                  Length3: 0,
                  ConnectionType1: 15,
                  Length1: 0,
                  ExternalLength1: 32,
                  OuterDiameter1: 0,
                  OuterDiameterLength1: 0,
                  BodyOuterDiameter: 0,
                  InsulationThickness: 0,
                  ArticleProviderName: 'Unspecified',
                  Runner: 0,
                  Source: 0,
                  Subcategory: 'ROUNDED',
                  Type: 'Cover',
                  Language: 'EN-EN',
                  ProductSeries: '1M',
                  NormId: 0
                }
              }
            },
            binaries: {
              ModelGeometryTrimBim: {
                type: 'TrimBim geometry',
                description:
                  'TrimBim geometry generated with Stabiplan Content',
                fileName:
                  'e97a986e-9977-4c9c-806c-d36a1a949afe_ModelGeometryTrimBim.trb8',
                mimeType: 'application/octet-stream',
                url:
                  'https://topaz-stg.mepdevops.com/v1.0/binaries/e97a986e-9977-4c9c-806c-d36a1a949afe/ModelGeometryTrimBim',
                permanentUrl:
                  'https://topaz-stg.mepdevops.com/v1.0/binaries/e97a986e-9977-4c9c-806c-d36a1a949afe/ModelGeometryTrimBim',
                etag: '1567432703'
              }
            }
          }
        ],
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
      [
        [
          {
            property: 'Type',
            selectedValue: {
              value: 'Cover',
              displayValue: 'Cover',
              disabled: false,
              softSelected: true,
              measureUnit: MeasureUnit.none
            }
          }
        ],
        false
      ],
      [
        [
          {
            property: 'Diameter1',
            selectedValue: {
              value: 'Cover',
              displayValue: 'Cover',
              disabled: false,
              softSelected: true,
              measureUnit: MeasureUnit.none
            }
          }
        ],
        true
      ],
      [
        [
          {
            property: 'Type',
            selectedValue: undefined
          }
        ],
        true
      ],
      [
        [
          {
            property: 'Type',
            selectedValue: {
              value: 'Cover',
              displayValue: undefined,
              disabled: false,
              softSelected: true,
              measureUnit: MeasureUnit.none
            }
          }
        ],
        true
      ],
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
      [
        [
          {
            property: 'Type',
            selectedValue: {
              value: 'Cover',
              displayValue: 'Cover',
              disabled: false,
              softSelected: true,
              measureUnit: MeasureUnit.none
            }
          }
        ],
        'Cover'
      ],
      [
        [
          {
            property: 'Diameter1',
            selectedValue: {
              value: 'Cover',
              displayValue: 'Cover',
              disabled: false,
              softSelected: true,
              measureUnit: MeasureUnit.none
            }
          }
        ],
        undefined
      ],
      [
        [
          {
            property: 'Type',
            selectedValue: undefined
          }
        ],
        undefined
      ],
      [
        [
          {
            property: 'Type',
            selectedValue: {
              value: 'Cover',
              displayValue: undefined,
              disabled: false,
              softSelected: true,
              measureUnit: MeasureUnit.none
            }
          }
        ],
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
    .cases([])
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
        component.selectableProperties = selectableProperties;
        component.dataLists = dataLists;

        (component as any).filterUnselectedColumns();

        expect(component.selectableProperties).toEqual(
          expectedSelectableProperties
        );
      }
    );

  using
    .cases([])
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
});
