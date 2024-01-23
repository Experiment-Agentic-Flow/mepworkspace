/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddFittingPopupComponent } from './add-fitting-popup.component';
import { initialState } from '../../+state/tool-belt.reducer';

import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { provideMockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';
import { AddFittingPopupFacade } from '../../+state/add-fitting-popup/add-fitting-popup-facade';
import { TOOLBELT_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { ADD_FITTING_POPUP_FACADE_TOKEN } from '../../../../../../toolbelt/data-access/src/lib/domain/facades-models/add-fitting-popup-facade-interface';

describe('AddFittingPopupComponent', () => {
  let component: AddFittingPopupComponent;
  let fixture: ComponentFixture<AddFittingPopupComponent>;
  let facade= <AddFittingPopupFacade> { };
  facade.selectManageMode = jest.fn().mockReturnValue(of(false));
  facade.InitializeSystemInfo = jest.fn();
  facade.setManageModeAction = jest.fn();
  facade.sendClosePopupAction = jest.fn();
  const mockToolbeltFacade = {
    showWindow: jest.fn()
  }
  
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddFittingPopupComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideMockStore({
          initialState,
        }),
        { provide: ADD_FITTING_POPUP_FACADE_TOKEN, useValue: facade },
        {provide: TOOLBELT_FACADE_TOKEN, useValue: mockToolbeltFacade}
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddFittingPopupComponent);
    component = fixture.componentInstance;
    component.isManageMode = false;
    component.isManageMode$ = of(false);
    component.isManageModeSubscription = of(false).subscribe();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should dispatch InitializeSystemDefon init', () => {
    const spy = jest.spyOn(component.facade, 'InitializeSystemInfo');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should set isManageMode to true when ngOnInit is called', () => {
    const spy = jest.spyOn(component.facade, 'selectManageMode');
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  });

  it('should dispatch setManageModeAction', () => {
    const spy = jest.spyOn(component.facade, 'setManageModeAction');
    component.isManageMode = true;
    component.onDoneClick();
    expect(spy).toHaveBeenCalled();
  });

  it('should dispatch sendClosePopupAction', () => {
    const spy = jest.spyOn(component.facade, 'sendClosePopupAction');
    component.isManageMode = false;
    component.onDoneClick();
    expect(spy).toHaveBeenCalled();
  });

  it('should unsubscribe from isManageMode$ when component is destroyed', () => {
    const spy = jest.spyOn(component.isManageModeSubscription, 'unsubscribe');
    component.ngOnDestroy();
    expect(spy).toHaveBeenCalled();
  });

});
