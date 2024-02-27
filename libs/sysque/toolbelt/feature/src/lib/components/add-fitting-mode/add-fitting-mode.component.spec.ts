/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { AddFittingModeComponent } from './add-fitting-mode.component';
import { GlobalConstants } from '../../constants/global-constants';

describe('AddFittingPopupComponent', () => {
  let component: AddFittingModeComponent;
  let fixture: ComponentFixture<AddFittingModeComponent>;
  let addEventListenerSpy: jest.SpyInstance;
  let removeEventListenerSpy: jest.SpyInstance;


  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddFittingModeComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],

    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddFittingModeComponent);
    component = fixture.componentInstance;
    component.isManageMode = false;
    addEventListenerSpy = jest.spyOn(window, 'addEventListener');
    removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');
    fixture.detectChanges();
  });

  afterEach(() => {
    addEventListenerSpy.mockRestore();
    removeEventListenerSpy.mockRestore();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should add storage event listener on init', () => {
    component.ngOnInit();

    expect(addEventListenerSpy).toHaveBeenCalledWith('storage', expect.any(Function));
  });

  it('should remove storage event listener on destroy', () => {
    component.ngOnDestroy();

    expect(removeEventListenerSpy).toHaveBeenCalledWith('storage', expect.any(Function));
  });

  it('should set warningMessage to correct value when storage event is dispatched', () => {
    const warningMessage = 'Test warning message';
    const event = new StorageEvent('storage', {
      key: GlobalConstants.ADD_TO_SYSTEM_ALERT,
      newValue: JSON.stringify(warningMessage),
    });

    component.handleStorageEvent(event);

    expect(component.warningMessage).toBe(warningMessage);
  });

  it('should set isManageMode input property', () => {
    component.isManageMode = true;
    expect(component.isManageMode).toBe(true);
  });

  it('should emit notifyDoneClick event on onDoneClick call', () => {
    const spy = jest.spyOn(component.notifyDoneClick, 'emit');
    component.onDoneClick();
    expect(spy).toHaveBeenCalled();
  });

  it('should set warningMessage to empty string when onDismissClick is called', () => {
    component.warningMessage = 'Some warning message';

    component.onDismissClick();

    expect(component.warningMessage).toBe('');
  });
});