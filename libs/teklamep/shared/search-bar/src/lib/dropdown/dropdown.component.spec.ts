/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DropdownComponent } from './dropdown.component';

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

  it('resetValue - should reset selected value to placeholder', () => {
    component.textValue = 'test';
    (component.searchFilter as any) = { placeholder: 'someValue' };

    component.resetValue();

    expect(component.textValue).toEqual(component.searchFilter.placeholder);
  });

  [
    { toggleValue: true, expectedCallTimes: 1 },
    { toggleValue: false, expectedCallTimes: 0 },
  ].forEach((args) => {
    it('resetValue - should call toggle on when list open', () => {
      component.toggleShow = args.toggleValue;
      spyOn(component, 'toggleShowOptions');

      component.resetValue();

      expect(component.toggleShowOptions).toHaveBeenCalledTimes(args.expectedCallTimes);
    });
  });

  it('onSelect - should change selected value', () => {
    component.textValue = 'test';
    let expectedResult = 'someOtherValue';
    (component.searchFilter as any) = { placeholder: 'someValue' };
    spyOn(component.selectedOption, 'emit');

    component.onSelect(expectedResult);

    expect(component.textValue).toEqual(expectedResult);
    expect(component.selectedOption.emit).toHaveBeenCalledWith({
      ...component.searchFilter,
      selectedValue: expectedResult,
    });
  });

  it('onSelect - should call toggle', () => {
    component.textValue = 'test';
    let expectedResult = 'someOtherValue';
    spyOn(component, 'toggleShowOptions');

    component.onSelect(expectedResult);

    expect(component.toggleShowOptions).toHaveBeenCalledTimes(1);
    expect(component.textValue).toEqual(expectedResult);
  });

  [
    { toggleValue: true, expectedResult: false },
    { toggleValue: false, expectedResult: true },
  ].forEach((args) => {
    it('toggleShowOptions - should switch toggle show value', () => {
      component.toggleShow = args.toggleValue;

      component.toggleShowOptions();

      expect(component.toggleShow).toEqual(args.expectedResult);
    });
  });

  [
    { toggleValue: true, expectedResult: true },
    { toggleValue: false, expectedResult: false },
  ].forEach((args) => {
    it('toggleShowOptions - should set correct value', () => {
      component.toggleShow = !args.toggleValue;

      component.toggleShowOptions(args.toggleValue);

      expect(component.toggleShow).toEqual(args.expectedResult);
    });
  });
});
