/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { DxButtonModule } from 'devextreme-angular';
import { AddFittingPopupComponent } from './add-fitting-popup.component';
import { ToolBeltState, initialState } from '../../+state/tool-belt.reducer';
import { Store } from '@ngrx/store';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { provideMockStore } from '@ngrx/store/testing';
import { InitializeSystemInfo, sendClosePopupAction, setManageModeAction } from '../../+state/toolbelt.actions';
import { of } from 'rxjs';

describe('ApplyIdComponent', () => {
  let component: AddFittingPopupComponent;
  let fixture: ComponentFixture<AddFittingPopupComponent>;
  let store: Store<ToolBeltState>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddFittingPopupComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideMockStore({
          initialState,
        }),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    store = TestBed.inject(Store);
    fixture = TestBed.createComponent(AddFittingPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should dispatch InitializeSystemDefon init', () => {
    jest.spyOn(store, 'dispatch');
    component.ngOnInit();
    expect(store.dispatch).toHaveBeenCalledWith(InitializeSystemInfo());
  });

  it('should set isManageMode to true when ngOnInit is called', () => {
    jest.spyOn(store, 'select').mockReturnValue(of(true));
    component.ngOnInit();
    expect(component.isManageMode).toEqual(true);
  });

  it('should set isManageMode to true when ngOnInit is called', () => {
    jest.spyOn(store, 'select').mockReturnValue(of(false));
    component.ngOnInit();
    expect(component.isManageMode).toEqual(false);
  });

  it('should dispatch sendClosePopupAction', () => {
    jest.spyOn(store, 'select').mockReturnValue(of(false));
    jest.spyOn(store, 'dispatch');
    component.onDoneClick();
    expect(store.dispatch).toHaveBeenCalledWith(sendClosePopupAction());
  });

  
  it('should dispatch sendClosePopupAction', () => {
    jest.spyOn(store, 'select').mockReturnValue(of(true));
    jest.spyOn(store, 'dispatch');
    component.ngOnInit();
    component.onDoneClick();
    expect(store.dispatch).toHaveBeenCalledWith(setManageModeAction({mode: false}));
  });

  it('should unsubscribe from isManageMode$ when component is destroyed', () => {
    const spy = jest.spyOn(component.isManageModeSubscription, 'unsubscribe');
    component.ngOnDestroy();
    expect(spy).toHaveBeenCalled();
  });

});
