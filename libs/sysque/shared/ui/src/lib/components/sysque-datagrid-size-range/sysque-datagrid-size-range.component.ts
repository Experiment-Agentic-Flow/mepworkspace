/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, OnInit } from '@angular/core';
import { ColumnsData, convertSysqueSizeRangeVMToColumns, getSysqueSizeRangeVMByColumnMaxValue, getSysqueSizeRangeVMByColumnMinValue, SysqueSelectionVM, SysqueSizeRangeItemsVM, SysqueSizeRangeVM } from '../../models/sysque-size-range-vm';

@Component({
  selector: 'sysque-datagrid-size-range',
  templateUrl: './sysque-datagrid-size-range.component.html',
  styleUrls: ['./sysque-datagrid-size-range.component.scss'],
})
export class SysqueDatagridSizeRangeComponent implements OnInit {
  @Input() dataGrid: SysqueSizeRangeVM = new SysqueSizeRangeVM();
  public columns: ColumnsData[] = [];
  public selectedMinSizeRange: string;
  public sizeMinRanges: string[];
  public selectedMaxSizeRange: string;
  public sizeMaxRanges: string[];

  public minSelectedItems: SysqueSizeRangeItemsVM[] = [];
  public maxSelectedItems: SysqueSizeRangeItemsVM[] = [];

  // selected items in the grid
  public selectedItem: SysqueSizeRangeItemsVM[] = [];
  public selectedRowKeys: any[] = [];

  public ngOnInit(): void {

    this.columns = convertSysqueSizeRangeVMToColumns(this.dataGrid.sizeRangeItems);

    this.sizeMinRanges = this.sizeMaxRanges = [...new Set(this.dataGrid.sizeRangeItems.map(row => row[Object.keys(row)[1]]).map(String))];

    this.selectedItem = this.dataGrid.sizeRangeItems;
  }

  public onMinSizeRangeChanged(event: string): void {
    this.selectedMinSizeRange = event;
    this.minSelectedItems = getSysqueSizeRangeVMByColumnMinValue(this.dataGrid.sizeRangeItems, parseInt(event));
  }

  public onMaxSizeRangeChanged(event: string): void {
    this.selectedMaxSizeRange = event;
    this.maxSelectedItems = getSysqueSizeRangeVMByColumnMaxValue(this.dataGrid.sizeRangeItems, parseInt(event));

    this.selectedItem = this.minSelectedItems.filter(item => this.maxSelectedItems.some(maxItem => maxItem.id === item.id));
    this.selectedRowKeys = this.selectedItem.map(item => item.id);
  }

}

