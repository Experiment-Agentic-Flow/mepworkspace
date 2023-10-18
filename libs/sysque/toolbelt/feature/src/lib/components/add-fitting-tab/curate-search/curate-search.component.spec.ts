import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CurateSearchComponent } from './curate-search.component';
import { SelectionVm } from '../../../models/selection-vm';
import {  DxButtonModule, DxSelectBoxModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('CurateSearchComponent', () => {
  let component: CurateSearchComponent;
  let fixture: ComponentFixture<CurateSearchComponent>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CurateSearchComponent],
      imports: [DxSelectBoxModule, DxButtonModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],

    }).compileComponents();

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

  it('should update selectedItem onValueChanged', () => {
    const selectionVm = new SelectionVm();
    component.onValueChanged({ value: 'test' }, selectionVm);
    expect(selectionVm.selectedItem).toBe('test');
  });


  it('should update value onUpdateSearchValue', () => {
    component.onUpdateSearchValue('test');
    expect(component.curateSearchVm.searchValue).toBe('test');
  });

  it('should set value of search button visibility', () => {
    component.onUpdateSearchValue('test');
    expect(component.isSearchButtonDisabled).toBeFalsy();
  });

  it('should have value of vm', () => {
    component.onUpdateSearchValue('test');
    component.onSearchClick();
    expect(component.curateSearchVm.searchValue).toBe('test');
    expect(component.curateSearchVm.selectionsVm.filter(s=>s.selectedItem !== null).length).toBe(0);
  });
  
});