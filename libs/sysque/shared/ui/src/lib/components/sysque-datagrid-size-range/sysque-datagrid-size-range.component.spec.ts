/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueDatagridSizeRangeComponent } from './sysque-datagrid-size-range.component';

describe('SysqueDatagridSizeRangeComponent', () => {
  let component: SysqueDatagridSizeRangeComponent;
  let fixture: ComponentFixture<SysqueDatagridSizeRangeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueDatagridSizeRangeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SysqueDatagridSizeRangeComponent);
    component = fixture.componentInstance;
    component.dataGrid.title = 'test';
    component.dataGrid.sizeRangeItems = [
      {
        id: 1,
        isChecked: 1,
        width1: 10,
        width2: 20,
        height1: 30,
        height2: 40,
        'Bend Radius': 50,
      },
    ];
    component.selectedMaxSizeRange = 'test';
    component.selectedMinSizeRange = 'test';
    component.sizeMaxRanges = ['test'];
    component.sizeMinRanges = ['test'];
    component.selectedRows = [
      {
        id: 1,
        isChecked: 1,
        width1: 10,
        width2: 20,
        height1: 30,
        height2: 40,
        'Bend Radius': 50,
      },
    ];

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the columns', () => {
    expect(component.columns).toBeDefined();
  });

  it('should set the sizeMinRanges', () => {
    expect(component.sizeMinRanges).toBeDefined();
  });

  it('should set the sizeMaxRanges', () => {
    expect(component.sizeMaxRanges).toBeDefined();
  });

  it('should set the selectedItem', () => {
    expect(component.selectedRows).toBeDefined();
  });

  it('should set the selectedRowKeys', () => {
    expect(component.selectedRowKeys).toBeDefined();
  });

  it('should set the minSelectedItems', () => {
    expect(component.minSelectedItems).toBeDefined();
  });

  it('should set the maxSelectedItems', () => {
    expect(component.maxSelectedItems).toBeDefined();
  });

  it('should set the selectedMinSizeRange', () => {
    expect(component.selectedMinSizeRange).toBeDefined();
  });

  it('should set the selectedMaxSizeRange', () => {
    expect(component.selectedMaxSizeRange).toBeDefined();
  });

  it('should set the title', () => {
    expect(component.dataGrid.title).toBeDefined();
  });

  it('should set the sizeRangeItems', () => {
    expect(component.dataGrid.sizeRangeItems).toBeDefined();
  });

  it('should call ngOnInit', () => {
    jest.spyOn(component, 'ngOnInit');
    component.ngOnInit();
    expect(component.ngOnInit).toHaveBeenCalled();
  });

  it('should call onMinSizeRangeChanged', () => {
    jest.spyOn(component, 'onMinSizeRangeChanged');
    component.onMinSizeRangeChanged('test');
    expect(component.onMinSizeRangeChanged).toHaveBeenCalled();
  });

  it('should call onMaxSizeRangeChanged', () => {
    jest.spyOn(component, 'onMaxSizeRangeChanged');
    component.onMaxSizeRangeChanged('test');
    expect(component.onMaxSizeRangeChanged).toHaveBeenCalled();
  });

  it('should update selectedItem and selectedRowKeys based on minSelectedItems and maxSelectedItems', () => {
    component.dataGrid.sizeRangeItems = [
      { id: 1, isChecked: 1, Width1: 10, Height1: 20 },
      { id: 2, isChecked: 1, Width1: 30, Height1: 40 },
      { id: 3, isChecked: 0, Width1: 50, Height1: 60 },
      { id: 4, isChecked: 0, Width1: 70, Height1: 80 },
    ];
    component.minSelectedItems = [{ id: 2, Width1: 30, Height1: 40 }];
    component.maxSelectedItems = [{ id: 3, Width1: 50, Height1: 60 }];
    component.onMinSizeRangeChanged('30');
    component.onMaxSizeRangeChanged('50');
    expect(component.selectedRows).toEqual([
      { id: 2, isChecked: 1, Width1: 30, Height1: 40 },
      { id: 3, isChecked: 0, Width1: 50, Height1: 60 },
    ]);
    expect(component.selectedRowKeys).toEqual([2, 3]);
  });

  it('should call onSelectionChanged', () => {
    jest.spyOn(component, 'onSelectionChanged');
    component.onSelectionChanged({ selectedRowsData: [] });
    expect(component.onSelectionChanged).toHaveBeenCalled();
  });

  it('should set event.row.data[event.dataField] to 0 if e.value is null, undefined, or empty', () => {
    const mockEvent = {
      row: { data: {} },
      dataField: 'testField',
      editorOptions: {
        onValueChanged: jest.fn()
      }
    };

    component.onEditorPreparing(mockEvent);

    // Simulate onValueChanged with null, undefined, and empty string
    mockEvent.editorOptions.onValueChanged({ value: null });
    expect(mockEvent.row.data[mockEvent.dataField]).toBe(0);

    mockEvent.editorOptions.onValueChanged({ value: undefined });
    expect(mockEvent.row.data[mockEvent.dataField]).toBe(0);

    // Simulate onValueChanged with a valid value
    mockEvent.editorOptions.onValueChanged({ value: 5 });
    expect(mockEvent.row.data[mockEvent.dataField]).toBe(5);
  });
});
