/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DropdownFilter, DropdownFilterItem } from '../../models/filter-dropdown';

import { DropdownComponent } from './dropdown.component';
import { using } from 'jasmine-test-cases';
import { FilterType } from '../../models/filter-type';
import { keyCodes } from '../../util';
import { BehaviorSubject } from 'rxjs';

describe('DropdownComponent', () => {
  let component: DropdownComponent;
  let fixture: ComponentFixture<DropdownComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DropdownComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DropdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  using
    .cases([[new DropdownFilterItem('', '', '')], false], [[], false], [undefined, true])
    .it('set data input', (testValue, showLoadingScreenExpectedValue) => {
      component.showLoadingScreen = true;
      spyOn(component, 'assignDataSource').and.callFake(() => {});

      component.data = testValue;

      expect(component.showLoadingScreen).toEqual(showLoadingScreenExpectedValue);
      expect(component.assignDataSource).toHaveBeenCalledWith(testValue);
    });

  using
    .cases([FilterType.CheckboxDropdown, true, true], [FilterType.SearchDropdown, false, false])
    .it('initializeFilterData', (filterType, isCheckboxExpectedValue, isGrouped) => {
      const testLabel = 'testLabel';
      const testGroup = 'testGroup';
      const filter = new DropdownFilter();
      filter.data = [];
      filter.filterType = filterType;
      filter.groupName = testGroup;
      filter.isGrouped = isGrouped;
      filter.label = testLabel;
      filter.sortGroupsDescending = true;
      component.filterData = filter;

      component.initializeFilterData();

      expect(component.label).toEqual(testLabel);
      expect(component.isCheckboxDropdown).toEqual(isCheckboxExpectedValue);
      expect(component.isGrouped).toEqual(isGrouped);
      expect(component.currentValue).toBeUndefined();
      if (isGrouped) {
        expect(component.dataSource).toBeDefined();
      } else {
        expect(component.dataSource).toBeUndefined();
      }
    });

  [
    { currentValue: 'test', expectedValue: undefined },
    { currentValue: ['test', 'test'], expectedValue: [] },
  ].forEach((args) => {
    it('ngOnInit', () => {
      component.currentValue = args.currentValue;
      component.resetFiltersSubject = new BehaviorSubject('');

      spyOn(component.resetFiltersSubject, 'subscribe').and.callThrough();
      spyOn(component, 'initializeFilterData');

      component.ngOnInit();

      expect(component.currentValue).toEqual(args.expectedValue);
      expect(component.resetFiltersSubject.subscribe).toHaveBeenCalledTimes(1);
      expect(component.initializeFilterData).toHaveBeenCalledTimes(1);
    });
  });

  it('assignDataSource not grouped', () => {
    const testValues: DropdownFilterItem[] = [];

    component.assignDataSource(testValues);

    expect(component.dataSource).toEqual(testValues);
  });

  it('assignDataSource grouped', () => {
    const testValues: DropdownFilterItem[] = [
      { id: '1', displayName: 'testName', originalName: 'testName', disabled: false },
    ];
    const group = 'testGroup';
    const filter = new DropdownFilter();
    filter.groupName = group;
    filter.sortGroupsDescending = true;

    component.isGrouped = true;
    component.filterData = filter;

    component.assignDataSource(testValues);

    expect(component.dataSource._store._array).toEqual(testValues);
    expect(component.dataSource._storeLoadOptions.group[0].selector).toEqual(group);
    expect(component.dataSource._storeLoadOptions.group[0].desc).toEqual(true);
  });

  using
    .cases(
      [undefined, 'test', undefined, 1],
      ['test', undefined, 'test', 1],
      ['test', 'test', undefined, 0],
      [null, undefined, undefined, 0],
      [undefined, undefined, undefined, 0]
    )
    .it('selectItem', (eventValue, eventPreviousValue, expectedCurrentValue, expectedEmitTimes) => {
      const event = { value: eventValue, previousValue: eventPreviousValue };

      spyOn(component.selected, 'emit');

      component.selectItem(event);

      expect(component.currentValue).toEqual(expectedCurrentValue);
      expect(component.selected.emit).toHaveBeenCalledTimes(expectedEmitTimes);
    });

  using
    .cases([[{ displayName: 'test1' }, { displayName: 'test2' }], 1, 0], [[], 0, 1])
    .it('inputValueChange', (testItems, removeMarginsCallTimes, addMarginsCallTimes) => {
      const targetValue = 't';
      const elementValue = 'testElement';
      // Create the event.
      const event = {
        component: {
          open: () => {},
        },
        element: {
          classList: elementValue,
        },
        event: {
          target: {
            value: targetValue,
          },
        },
      };

      spyOn(document, 'querySelector').and.callFake(() => {});
      spyOn(component as any, 'removeMarginDropdown');
      spyOn(component as any, 'addMarginDropdown');

      component.inputValueChange(event, testItems);

      expect(component.currentHtmlElement.classList).toEqual(elementValue);
      expect((component as any).removeMarginDropdown).toHaveBeenCalledTimes(removeMarginsCallTimes);
      expect((component as any).addMarginDropdown).toHaveBeenCalledTimes(addMarginsCallTimes);
    });

  using
    .cases(
      [
        {
          currentElement: 1,
          element: {
            instance: {
              element: () => {
                return 1;
              },
              close: () => {},
            },
          },
        },
        1,
      ],
      [
        {
          currentElement: 1,
          element: {
            instance: {
              element: () => {
                return 0;
              },
              close: () => {},
            },
          },
        },
        0,
      ]
    )
    .it('test reset search text on close dropdown', (input, callTimes) => {
      component.currentHtmlElement = input.currentElement;
      spyOn(component as any, 'removeMarginDropdown').and.callFake(() => {});

      component.resetSearchTextOnCloseDropdown(input.element);

      expect((component as any).removeMarginDropdown).toHaveBeenCalledTimes(callTimes);
    });

  let fieldMock = { click: () => {} };
  using
    .cases(
      [
        {
          event: { keyCode: keyCodes.Tab },
          component: {
            opened: false,
            field: () => fieldMock,
          },
        },
        1,
      ],
      [
        {
          event: { keyCode: keyCodes.Tab },
          component: {
            opened: true,
            field: () => fieldMock,
          },
        },
        0,
      ],
      [
        {
          event: { keyCode: 12 },
          component: {
            opened: false,
            field: () => fieldMock,
          },
        },
        0,
      ]
    )
    .it('test if dropdown opens on key up', (event, expectedNumberOfCalls) => {
      spyOn(event.component.field(), 'click');
      component.openList(event);
      fixture.detectChanges();

      expect(event.component.field().click).toHaveBeenCalledTimes(expectedNumberOfCalls);
    });

  using
    .cases(
      [{ classList: { remove: () => {} } }, { classList: { remove: () => {} } }, 1, 1],
      [undefined, { classList: { remove: () => {} } }, 0, 0]
    )
    .it(
      'removeMarginDropdown',
      (element, dropdownElement, currentHtmlElementRemoveCallTimes, dropdownContentRemoveCallTimes) => {
        component.currentHtmlElement = element;
        component.dropdownContent = dropdownElement;

        if (element) {
          spyOn(component.currentHtmlElement.classList, 'remove').and.callFake(() => {});
        }
        spyOn(component.dropdownContent.classList, 'remove').and.callFake(() => {});

        (component as any).removeMarginDropdown();
        if (element) {
          expect(component.currentHtmlElement.classList.remove).toHaveBeenCalledTimes(
            currentHtmlElementRemoveCallTimes
          );
        }
        expect(component.dropdownContent.classList.remove).toHaveBeenCalledTimes(dropdownContentRemoveCallTimes);
      }
    );

  using
    .cases(
      [{ classList: { add: () => {} } }, { classList: { add: () => {} } }, 1, 1],
      [undefined, { classList: { add: () => {} } }, 0, 0]
    )
    .it(
      'addMarginDropdown',
      (element, dropdownElement, currentHtmlElementAddCallTimes, dropdownContentAddCallTimes) => {
        component.currentHtmlElement = element;
        component.dropdownContent = dropdownElement;

        if (element) {
          spyOn(component.currentHtmlElement.classList, 'add').and.callFake(() => {});
        }
        spyOn(component.dropdownContent.classList, 'add').and.callFake(() => {});

        (component as any).addMarginDropdown();
        if (element) {
          expect(component.currentHtmlElement.classList.add).toHaveBeenCalledTimes(currentHtmlElementAddCallTimes);
        }
        expect(component.dropdownContent.classList.add).toHaveBeenCalledTimes(dropdownContentAddCallTimes);
      }
    );

  using
    .cases(
      [
        {
          event: {
            opened: true,
            instance: {
              element: () => {
                return 1;
              },
            },
          },
          element: 1,
          contains: false,
        },
        true,
      ],
      [
        {
          event: {
            opened: true,
            instance: {
              element: () => {
                return 1;
              },
            },
          },
          element: 0,
          contains: false,
        },
        false,
      ]
    )
    .it('testDisplayRedBorder', (input, expectedResult) => {
      component.currentHtmlElement = input.element;
      component.inputContains = input.contains;

      const result = (component as any).displayRedBorder(input.event);

      expect(result).toEqual(expectedResult);
    });
});
