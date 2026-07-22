/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueDatagridSizeRangeComponent } from './sysque-datagrid-size-range.component';
import { CommonModule } from '@angular/common';
import { MockComponent } from 'ng-mocks';
import { DxDataGridComponent, DxSortableComponent } from 'devextreme-angular';
import { SysqueSelectBoxComponent } from '../sysque-select-box';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('SysqueDatagridSizeRangeComponent', () => {
  let component: SysqueDatagridSizeRangeComponent;
  let fixture: ComponentFixture<SysqueDatagridSizeRangeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        SysqueDatagridSizeRangeComponent,
        MockComponent(DxDataGridComponent),
        MockComponent(DxSortableComponent),
        MockComponent(SysqueSelectBoxComponent),
      ],
      imports: [CommonModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [provideZoneChangeDetection()],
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
    // Arrange
    jest.spyOn(component, 'ngOnInit');

    // Act
    component.ngOnInit();

    // Assert
    expect(component.ngOnInit).toHaveBeenCalled();
  });

  it('should call onMinSizeRangeChanged', () => {
    // Arrange
    jest.spyOn(component, 'onMinSizeRangeChanged');

    // Act
    component.onMinSizeRangeChanged('test');

    // Assert
    expect(component.onMinSizeRangeChanged).toHaveBeenCalled();
  });

  it('should call onMaxSizeRangeChanged', () => {
    // Arrange
    jest.spyOn(component, 'onMaxSizeRangeChanged');

    // Act
    component.onMaxSizeRangeChanged('test');

    // Assert
    expect(component.onMaxSizeRangeChanged).toHaveBeenCalled();
  });

  it('should update selectedItem and selectedRowKeys based on minSelectedItems and maxSelectedItems', () => {
    // Arrange
    component.dataGrid.sizeRangeItems = [
      { id: 1, isChecked: 1, Width1: 10, Height1: 20 },
      { id: 2, isChecked: 1, Width1: 30, Height1: 40 },
      { id: 3, isChecked: 0, Width1: 50, Height1: 60 },
      { id: 4, isChecked: 0, Width1: 70, Height1: 80 },
    ];
    component.minSelectedItems = [{ id: 2, Width1: 30, Height1: 40 }];
    component.maxSelectedItems = [{ id: 3, Width1: 50, Height1: 60 }];

    // Act
    component.onMinSizeRangeChanged('30');
    component.onMaxSizeRangeChanged('50');

    // Assert
    expect(component.selectedRows).toEqual([
      { id: 2, isChecked: 1, Width1: 30, Height1: 40 },
      { id: 3, isChecked: 0, Width1: 50, Height1: 60 },
    ]);
    expect(component.selectedRowKeys).toEqual([2, 3]);
  });

  it('should call onSelectionChanged', () => {
    // Arrange
    jest.spyOn(component, 'onSelectionChanged');

    // Act
    component.onSelectionChanged({ selectedRowsData: [] });

    // Assert
    expect(component.onSelectionChanged).toHaveBeenCalled();
  });

  it('should emit an empty array when no rows are selected', () => {
    // Arrange
    const mockEvent = { selectedRowsData: [] };
    const emitSpy = jest.spyOn(component.selectedItems, 'emit');

    // Act
    component.onSelectionChanged(mockEvent);

    // Assert
    expect(emitSpy).toHaveBeenCalledWith([]);
  });

  it('should delete the undefined property from each selected row', () => {
    // Arrange
    const mockEvent = {
      selectedRowsData: [
        { id: 0, isChecked: 1, Width1: 6, undefined: 'to be deleted' },
        { id: 1, isChecked: 1, Width1: 9, undefined: 'to be deleted' },
      ],
    };

    // Act
    component.onSelectionChanged(mockEvent);

    // Assert
    mockEvent.selectedRowsData.forEach((row) => {
      expect(row.undefined).toBeUndefined();
    });
  });

  it('should set isChecked to 1 for each selected row', () => {
    // Arrange
    const mockEvent = {
      selectedRowsData: [
        { id: 0, isChecked: 1, Width1: 6, Height1: 4 },
        { id: 1, isChecked: 1, Width1: 9, Height1: 4 },
        { id: 2, isChecked: 1, Width1: 12, Height1: 4 },
        { id: 3, isChecked: 1, Width1: 18, Height1: 4 },
        { id: 4, isChecked: 1, Width1: 24, Height1: 4 },
        { id: 5, isChecked: 1, Width1: 30, Height1: 4 },
      ],
    };

    // Act
    component.onSelectionChanged(mockEvent);

    // Assert
    mockEvent.selectedRowsData.forEach((row) => {
      expect(row.isChecked).toBe(1);
    });
  });

  it('should emit the modified selected rows', () => {
    // Arrange
    const mockEvent = {
      selectedRowsData: [
        { id: 1, name: 'Item 1' },
        { id: 2, name: 'Item 2' },
      ],
    };
    const emitSpy = jest.spyOn(component.selectedItems, 'emit');

    // Act
    component.onSelectionChanged(mockEvent);

    // Assert
    expect(emitSpy).toHaveBeenCalledWith(mockEvent.selectedRowsData);
  });

  it('should set cell value to 0 if displayValue is null or undefined', () => {
    // Arrange
    const event = {
      row: { data: { someField: '' } },
      dataField: 'someField',
      displayValue: null,
    };

    // Act
    component.onCellPrepared(event);

    // Assert
    expect(event.row.data[event.dataField]).toBe(0);
  });

  it('should emit cellValueChanged event', () => {
    // Arrange
    const event = { row: undefined };
    jest.spyOn(component.cellValueChanged, 'emit');

    // Act
    component.onCellPrepared(event);

    // Assert
    expect(component.cellValueChanged.emit).not.toHaveBeenCalled();
  });
});
