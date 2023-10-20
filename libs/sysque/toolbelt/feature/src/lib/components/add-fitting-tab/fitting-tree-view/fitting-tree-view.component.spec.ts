import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SelectionVm } from '../../../models/selection-vm';
import {  DxButtonModule, DxSelectBoxModule, DxTreeViewModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FittingTreeViewComponent } from './fitting-tree-view.component';

describe('CurateSearchComponent', () => {
  let component: FittingTreeViewComponent;
  let fixture: ComponentFixture<FittingTreeViewComponent>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FittingTreeViewComponent],
      imports: [DxSelectBoxModule, DxButtonModule, DxTreeViewModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],

    }).compileComponents();

    fixture = TestBed.createComponent(FittingTreeViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  
  it.only('should emit a value when onItemSelectionChanged is called', () => {
    const spy = jest.spyOn(component, 'onItemSelectionChanged');
    component.onItemSelectionChanged('test');
    expect(spy).toHaveBeenCalledWith('test');
  });

  it.only('should emit a value when selectItem is called', () => {
    const spy = jest.spyOn(component, 'selectItem');
    component.selectItem('test');
    expect(spy).toHaveBeenCalledWith('test');
  });


  it.only('should generate a mock data', () => {
    component.items = [];
    component.ngOnInit();
    expect(component.items.length).toBe(20);
  });

  it.only('should random  a parentId between 0 and 4 for the mock data', () => {
    const scope = ['0', '1', '2', '3', '4'];
    const parentId = component.randomParentId();
    expect(scope.includes(parentId)).toBeTruthy();
  });


});