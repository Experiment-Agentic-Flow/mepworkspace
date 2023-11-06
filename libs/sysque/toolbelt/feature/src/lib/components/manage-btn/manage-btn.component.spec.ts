import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import {  ManageBtnComponent } from './manage-btn.component';
import { Store } from '@ngrx/store';
import { toolGroupsData } from '../../../../../data-access/src/lib/domain/data/tool-items.data';
import { ToolBeltState } from '../../+state/tool-belt.reducer';
import { provideMockStore } from '@ngrx/store/testing';
import { setAddFittingModeAction } from '../../+state/toolbelt.actions';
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
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideMockStore({
          initialState,
        }),
      ]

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


  // it('should dispatch setAddFittingModeAction', () => {
  //   jest.spyOn(store, 'dispatch');
  //   component.setAddFittingMode();
  //   expect(store.dispatch).toHaveBeenCalledWith(setAddFittingModeAction({ mode: true}));
  // });
});
