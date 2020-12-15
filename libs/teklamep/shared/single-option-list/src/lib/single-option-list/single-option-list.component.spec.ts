/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SingleOptionListComponent, SortingCriteria } from './single-option-list.component';
import { SingleOptionListComponentMocks } from './single-option-list.component.mocks';
import { using } from 'jasmine-test-cases';

describe('SingleOptionListComponent', () => {
  let component: SingleOptionListComponent;
  let fixture: ComponentFixture<SingleOptionListComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SingleOptionListComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SingleOptionListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  using.cases([0, 1, false], [1, 1, true]).it('test if should select', (selectedIndex, index, expectedResult) => {
    component.selectedIndex = selectedIndex;

    const result = component.isSelected(index);

    expect(result).toEqual(expectedResult);
  });

  using
    .cases([1, 0, false], [-1, 1, false], [1, 1, true])
    .it('test if should preselect', (preselectedIndex, index, expectedResult) => {
      component.preselectedIndex = preselectedIndex;

      const result = component.isPreselected(index);

      expect(result).toEqual(expectedResult);
    });

  using
    .cases([0, 1, 0, 0], [1, 1, -1, -1])
    .it('test selection indexes', (index, selectedIndex, resultedSelectedIndex, resultedPreselectedIndex) => {
      spyOn(component.selectedIndexChange, 'emit');
      component.selectedIndex = selectedIndex;

      component.onSelect(index);

      expect(component.selectedIndex).toEqual(resultedSelectedIndex);
      expect(component.preselectedIndex).toEqual(resultedPreselectedIndex);
      expect(component.selectedIndexChange.emit).toHaveBeenCalledWith(resultedSelectedIndex);
      expect(component.selectedIndexChange.emit).toHaveBeenCalledTimes(1);
    });

  using
    .cases(
      [SingleOptionListComponentMocks.keyDownEventArrowDown, 1, 2, undefined, 0],
      [SingleOptionListComponentMocks.keyDownEventArrowDown, 2, 2, undefined, 0],
      [SingleOptionListComponentMocks.keyDownEventArrowUp, 0, -1, undefined, 0],
      [SingleOptionListComponentMocks.keyDownEventArrowUp, -1, -1, undefined, 0],
      [SingleOptionListComponentMocks.keyDownEventEnter, 1, 1, 1, 1],
      [SingleOptionListComponentMocks.keyDownEventTab, 2, -1, undefined, 0],
      [SingleOptionListComponentMocks.defaultEvent, -1, -1, undefined, 0]
    )
    .it(
      'test onKeyDown events',
      (onKeyDownEvent, preselectedIndex, resultedPreselectedIndex, selectedIndex, numberOfCalls) => {
        spyOn(component.selectedIndexChange, 'emit');

        component.preselectedIndex = preselectedIndex;
        (component as any).objects = SingleOptionListComponentMocks.testObject;

        component.onKeyDown(onKeyDownEvent);

        expect(component.preselectedIndex).toEqual(resultedPreselectedIndex);
        expect(component.selectedIndex).toEqual(selectedIndex);
        expect(component.selectedIndexChange.emit).toHaveBeenCalledTimes(numberOfCalls);
      }
    );

  using.cases([-1, -1], [1, 1]).it('test focus', (selectedIndex, preselectedIndex) => {
    component.selectedIndex = selectedIndex;

    component.onFocusLost(SingleOptionListComponentMocks.defaultEvent);

    expect(component.selectedIndex).toEqual(selectedIndex);
    expect(component.preselectedIndex).toEqual(preselectedIndex);
  });

  it('test input should set indexes', () => {
    component.selectedIndex = 1;

    expect((component as any)._selectedIndex).toEqual(1);
    expect(component.preselectedIndex).toEqual(1);
  });

  using
    .cases(
      [[], [], [], SortingCriteria.Ascending, 'name'],
      [undefined, undefined, undefined, SortingCriteria.Ascending, 'name'],
      [undefined, null, null, SortingCriteria.Ascending, 'name'],
      [
        undefined,
        SingleOptionListComponentMocks.testUnsortedObjects,
        SingleOptionListComponentMocks.testSortedObjects,
        SortingCriteria.Ascending,
        'name'
      ],
      [
        undefined,
        SingleOptionListComponentMocks.testUnsortedObjects,
        SingleOptionListComponentMocks.testUnsortedObjects,
        SortingCriteria.Ascending,
        undefined
      ],
      [
        SingleOptionListComponentMocks.testSortedObjects,
        SingleOptionListComponentMocks.testUnsortedObjectsEdited,
        SingleOptionListComponentMocks.testSortedObjectsEdited,
        SortingCriteria.Ascending,
        'name'
      ],
      [
        SingleOptionListComponentMocks.testSortedObjects,
        SingleOptionListComponentMocks.testUnsortedObjectsNew,
        SingleOptionListComponentMocks.testSortedObjectsNew,
        SortingCriteria.Ascending,
        'name'
      ],
      [[], [], [], SortingCriteria.Descending, 'name'],
      [undefined, undefined, undefined, SortingCriteria.Descending, 'name'],
      [
        undefined,
        SingleOptionListComponentMocks.testUnsortedObjects,
        SingleOptionListComponentMocks.testSortedObjectsReverse,
        SortingCriteria.Descending,
        'name'
      ]
    )
    .it(
      'test if should sort objects on change',
      (initialObjects, replacingObjects, resultedObjects, sortingCriteria: SortingCriteria, sortingProperty) => {
        component.properties = ['name', 'code'];
        component.sortingProperty = sortingProperty;
        component.sortingCriteria = sortingCriteria;

        component.objects = initialObjects;
        component.objects = replacingObjects;

        expect(component.objects).toEqual(resultedObjects);
      }
    );

  it('getValue to select - empty input', () => {
    (component as any)._objects = [{}];
    component.selectedIndex = 0;

    const result = (component as any).getValueToSelect([]);

    expect(result).toEqual({});
  });

  using
    .cases(
      [SingleOptionListComponentMocks.testSortedObjectsWithAddedElement, { name: 'Cool water 3', code: 'MS610' }],
      [SingleOptionListComponentMocks.testUnsortedObjects, { name: 'hot water', code: 'MS611' }]
    )
    .it('getValue to select -  good input', (inputData, expectedResult) => {
      (component as any)._objects = SingleOptionListComponentMocks.testUnsortedObjects;
      component.selectedIndex = 2;
      component.properties = ['name', 'code'];

      console.log('aici incepe testul');
      const result = (component as any).getValueToSelect(inputData);
      console.log('aici se termina testul');

      expect(result).toEqual(expectedResult);
    });

  it('stringify data - empty input', () => {
    const result = (component as any).stringifyData(undefined, undefined);

    expect(result).toEqual([]);
  });
});

describe('SingleOptionListComponent - IT', () => {
  let component: SingleOptionListComponent;
  let fixture: ComponentFixture<SingleOptionListComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SingleOptionListComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SingleOptionListComponent);
    component = fixture.componentInstance;
    (component as any).objects = SingleOptionListComponentMocks.testObject;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('Component initial state', () => {
    const selectedItems = fixture.debugElement.queryAll(By.css('.selected'));
    const preselectedItems = fixture.debugElement.queryAll(By.css('.preselected'));
    const disabledItems = fixture.debugElement.queryAll(By.css('.disabled'));
    const placeholder = fixture.debugElement.queryAll(By.css('.empty-list-placeholder'));
    const emptyList = fixture.debugElement.queryAll(By.css('.empty'));

    expect(selectedItems.length).toBe(0);
    expect(preselectedItems.length).toBe(0);
    expect(disabledItems.length).toBe(0);
    expect(placeholder.length).toBe(0);
    expect(emptyList.length).toBe(0);
  });

  using.cases([[]], [undefined]).it('Should show the empty list placeholder when lists are empty', testObject => {
    const placeholder = fixture.debugElement.queryAll(By.css('.empty-list-placeholder'));
    const emptyList = fixture.debugElement.queryAll(By.css('.empty'));

    expect(placeholder.length).toBe(0);
    expect(emptyList.length).toBe(0);

    (component as any).objects = testObject;
    fixture.detectChanges();

    const placeholderAfter = fixture.debugElement.queryAll(By.css('.empty-list-placeholder'));
    const emptyListAfter = fixture.debugElement.queryAll(By.css('.empty'));

    expect(placeholderAfter.length).toBe(1);
    expect(emptyListAfter.length).toBe(1);
  });

  it('The list items should be disabled', async () => {
    component.allItemsDisabled = true;

    fixture.detectChanges();
    await fixture.whenStable();

    const disabledItems = fixture.debugElement.queryAll(By.css('.disabled'));
    expect(disabledItems.length).toEqual(SingleOptionListComponentMocks.testObject.length);
  });

  it('Should call the click event on selection', () => {
    spyOn(component, 'onSelect');

    fixture.debugElement.queryAll(By.css('.list-item'))[0].nativeElement.dispatchEvent(new Event('click'));

    expect(component.onSelect).toHaveBeenCalledTimes(1);
  });

  it('Should switch to selected and preselected class', () => {
    const selectedItems = fixture.debugElement.queryAll(By.css('.selected'));
    const preselectedItems = fixture.debugElement.queryAll(By.css('.preselected'));
    expect(selectedItems.length).toBe(0);
    expect(preselectedItems.length).toBe(0);

    component.selectedIndex = 0;
    component.preselectedIndex = 1;

    fixture.detectChanges();

    const selectedItemsAfterChange = fixture.debugElement.queryAll(By.css('.selected'));
    const preselectedItemsAfterChange = fixture.debugElement.queryAll(By.css('.preselected'));
    expect(selectedItemsAfterChange.length).toBe(1);
    expect(preselectedItemsAfterChange.length).toBe(1);
    expect(selectedItemsAfterChange[0]).not.toBe(preselectedItemsAfterChange[0]);
  });

  it('Should the display all the properties', () => {
    (component as any).objects = [{ name: 'test1', code: 'code1' }, { name: 'test2', code: 'code2' }];
    component.properties = ['name', 'code'];
    fixture.detectChanges();

    const items = fixture.debugElement.queryAll(By.css('.item-property'));
    expect(items.length).toBe(4);
  });
});
