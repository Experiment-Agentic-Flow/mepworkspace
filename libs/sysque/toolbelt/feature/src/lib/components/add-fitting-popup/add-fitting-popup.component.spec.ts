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
import { InitializeSystemInfo, sendClosePopupAction } from '../../+state/toolbelt.actions';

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

  it('should dispatch sendClosePopupAction', () => {
    jest.spyOn(store, 'dispatch');
    component.onDoneClick();
    expect(store.dispatch).toHaveBeenCalledWith(sendClosePopupAction());
  });
});
