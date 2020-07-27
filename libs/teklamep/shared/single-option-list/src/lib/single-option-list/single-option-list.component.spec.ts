/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SingleOptionListComponent } from './single-option-list.component';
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
    .cases([0, 1, 0, 0], [1, 1, undefined, -1])
    .it('test selection indexes', (index, selectedIndex, resultedSelectedIndex, resultedPreselectedIndex) => {
      component.selectedIndex = selectedIndex;

      component.onSelect(index);

      expect(component.selectedIndex).toEqual(resultedSelectedIndex);
      expect(component.preselectedIndex).toEqual(resultedPreselectedIndex);
    });

  using
    .cases(
      [SingleOptionListComponentMocks.keyDownEventArrowDown, 1, 2, undefined],
      [SingleOptionListComponentMocks.keyDownEventArrowDown, 2, 2, undefined],
      [SingleOptionListComponentMocks.keyDownEventArrowUp, 0, -1, undefined],
      [SingleOptionListComponentMocks.keyDownEventArrowUp, -1, -1, undefined],
      [SingleOptionListComponentMocks.keyDownEventEnter, 1, 1, 1],
      [SingleOptionListComponentMocks.keyDownEventTab, 2, -1, undefined],
      [SingleOptionListComponentMocks.defaultEvent, -1, -1, undefined]
    )
    .it('test onKeyDown events', (onKeyDownEvent, preselectedIndex, resultedPreselectedIndex, selectedIndex) => {
      component.preselectedIndex = preselectedIndex;
      (component as any).objects = SingleOptionListComponentMocks.testObject;

      component.onKeyDown(onKeyDownEvent);

      expect(component.preselectedIndex).toEqual(resultedPreselectedIndex);
      expect(component.selectedIndex).toEqual(selectedIndex);
    });

  using.cases([undefined, -1], [0, 0]).it('test focus', (selectedIndex, preselectedIndex) => {
    component.selectedIndex = selectedIndex;

    component.onFocusLost(SingleOptionListComponentMocks.defaultEvent);

    expect(component.selectedIndex).toEqual(selectedIndex);
    expect(component.preselectedIndex).toEqual(preselectedIndex);
  });
});
