/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ManageBtnComponent } from './manage-btn.component';
import { Store } from '@ngrx/store';
import { toolGroupsData } from '../../../../../data-access/src/lib/domain/data/tool-items.data';
import { ToolBeltState } from '../../+state/tool-belt.reducer';
import { provideMockStore } from '@ngrx/store/testing';
import { setManageModeAction } from '../../+state/toolbelt.actions';
import { of } from 'rxjs';
import { CommonModule } from '@angular/common';
const initialState = {
  toolItemGroups: toolGroupsData,
};
describe('manageBtnComponent', () => {
  let component: ManageBtnComponent;
  let fixture: ComponentFixture<ManageBtnComponent>;
  let store: Store<ToolBeltState>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ManageBtnComponent],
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
    fixture = TestBed.createComponent(ManageBtnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should dispatch sendClosePopupAction', () => {
    jest.spyOn(store, 'select').mockReturnValue(of(true));
    jest.spyOn(store, 'dispatch');
    component.setManageMode();
    expect(store.dispatch).toHaveBeenCalledWith(setManageModeAction({ mode: true }));
  });
});
