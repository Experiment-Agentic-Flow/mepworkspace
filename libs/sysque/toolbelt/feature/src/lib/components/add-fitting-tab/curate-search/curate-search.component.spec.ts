import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CurateSearchComponent } from './curate-search.component';
import { SelectionVm } from '../../../models/selection-vm';
import {  DxButtonModule, DxSelectBoxModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { ToolBeltState } from '../../../+state/tool-belt.reducer';
import { toolGroupsData } from '../../../../../../data-access/src/lib/domain/data/tool-items.data';
import { showAddFittingResultPanelAction } from '../../../+state/toolbelt.actions';
import { CurateSearchVm } from '../../../models/curate-search-vm';

const initialState = {
  toolItemGroups: toolGroupsData,
};
describe('CurateSearchComponent', () => {
  let component: CurateSearchComponent;
  let fixture: ComponentFixture<CurateSearchComponent>;
  let store: Store<ToolBeltState>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CurateSearchComponent],
      imports: [DxSelectBoxModule, DxButtonModule],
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
    fixture = TestBed.createComponent(CurateSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set default values for component properties', () => {
    expect(component.isSearchButtonDisabled).toBe(true);
    expect(component.showClearButton).toBe(true);
  });

  it('should set curateSearchVm on component initialization', () => {
    expect(component.curateSearchVm).toBeDefined();
  });

  it('should update curateSearchVm onValueChanged', () => {
    component.curateSearchVm = new CurateSearchVm();
    component.onValueChanged({ value: 'test' },[{name:'test',id:"id"}], 'manufacturerID');
    expect(component.curateSearchVm.manufacturerID).toBe('id');
  });


  it('should update value onUpdateSearchValue', () => {
    component.onUpdateSearchValue('test');
    expect(component.curateSearchVm.searchWords).toBe('test');
  });

  it('should set value of search button visibility', () => {
    component.onUpdateSearchValue('test');
    expect(component.isSearchButtonDisabled).toBeFalsy();
  });

  it('should have value of vm', () => {
    component.onUpdateSearchValue('test');
    component.onSearchClick();
    expect(component.curateSearchVm.searchWords).toBe('test');
  });

  it('should dispatch showAddFittingResultPanelAction', () => {
    jest.spyOn(store, 'dispatch');
    component.onSearchClick();
    expect(store.dispatch).toHaveBeenCalledWith(showAddFittingResultPanelAction({mode: true}));
  });
  
});