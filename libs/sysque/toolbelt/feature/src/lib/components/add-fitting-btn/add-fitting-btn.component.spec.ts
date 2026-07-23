/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { AddFittingBtnComponent } from './add-fitting-btn.component';
import { Store } from '@ngrx/store';
import { toolGroupsData } from '../../../../../data-access/src/lib/domain/data/tool-items.data';
import { ToolBeltState } from '../../+state/tool-belt.reducer';
import { provideMockStore } from '@ngrx/store/testing';
import { setAddFittingModeAction } from '../../+state/toolbelt.actions';
import { CommonModule } from '@angular/common';
const initialState = {
  toolItemGroups: toolGroupsData,
};
describe('RootPathSelectorComponent', () => {
  let component: AddFittingBtnComponent;
  let fixture: ComponentFixture<AddFittingBtnComponent>;
  let store: Store<ToolBeltState>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddFittingBtnComponent],
      imports: [CommonModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideMockStore({
          initialState,
        }),
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    store = TestBed.inject(Store);
    fixture = TestBed.createComponent(AddFittingBtnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should dispatch setAddFittingModeAction', () => {
    jest.spyOn(store, 'dispatch');
    component.setAddFittingMode();
    expect(store.dispatch).toHaveBeenCalledWith(setAddFittingModeAction({ mode: true }));
  });
});
