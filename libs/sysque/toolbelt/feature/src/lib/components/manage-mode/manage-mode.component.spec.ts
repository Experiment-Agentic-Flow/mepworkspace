/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { initialState } from '../../+state/tool-belt.reducer';

import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ManageModeComponent } from './manage-mode.component';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';

describe('ManageModeComponent', () => {
  let component: ManageModeComponent;
  let fixture: ComponentFixture<ManageModeComponent>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ManageModeComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageModeComponent);
    component = fixture.componentInstance;
    component.isManageMode = false;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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

  it('should handle storage event for duplicate fitting update', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: 'duplicateFittingUpdate',
      newValue: JSON.stringify({}),
    });
  
    // Act
    component.handleStorageEvent(event);
  
    // Assert
    expect(component.onShowDuplicateError).toHaveBeenCalledWith(component.duplicateItemList);
    expect(console.log).toHaveBeenCalledWith('duplicateFittingUpdate', {});
  });
  
  it('should not handle storage event if new value is empty', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: 'duplicateFittingUpdate',
      newValue: '',
    });
  
    // Act
    component.handleStorageEvent(event);
  
    // Assert
    expect(component.onShowDuplicateError).not.toHaveBeenCalled();
    expect(console.log).not.toHaveBeenCalled();
  });
  
  it('should not handle storage event if key is not "duplicateFittingUpdate"', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: 'otherKey',
      newValue: JSON.stringify({}),
    });
  
    // Act
    component.handleStorageEvent(event);
  
    // Assert
    expect(component.onShowDuplicateError).not.toHaveBeenCalled();
    expect(console.log).not.toHaveBeenCalled();
  });
  
  it('should set replaceAll to false if response is falsy', () => {
    // Arrange
    const event = new StorageEvent('storage', {
      key: 'duplicateFittingUpdate',
      newValue: JSON.stringify(null),
    });
  
    // Act
    component.handleStorageEvent(event);
  
    // Assert
    expect(component.replaceAll).toBe(false);
  });

});
