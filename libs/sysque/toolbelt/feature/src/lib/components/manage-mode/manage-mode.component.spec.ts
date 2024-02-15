/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { initialState } from '../../+state/tool-belt.reducer';

import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ManageModeComponent } from './manage-mode.component';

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

});
