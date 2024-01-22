/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { initialState } from '../../+state/tool-belt.reducer';

import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { provideMockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';
import { AddFittingPopupFacade } from '../../+state/add-fitting-popup/add-fitting-popup-facade';
import { TOOLBELT_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { ADD_FITTING_POPUP_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/add-fitting-popup-facade-interface';
import { AddFittingModeComponent } from './add-fitting-mode.component';

describe('AddFittingPopupComponent', () => {
  let component: AddFittingModeComponent;
  let fixture: ComponentFixture<AddFittingModeComponent>;
 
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
