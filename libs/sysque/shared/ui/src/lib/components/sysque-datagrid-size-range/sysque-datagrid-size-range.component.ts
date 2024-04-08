/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, OnInit } from '@angular/core';
import { ColumnsData, convertSysqueSizeRangeVMToColumns, getSysqueSizeRangeVMByColumnMaxValue, getSysqueSizeRangeVMByColumnMinValue, SysqueSelectionVM, SysqueSizeRangeVM } from '../../models/sysque-size-range-vm';

@Component({
  selector: 'sysque-datagrid-size-range',
  templateUrl: './sysque-datagrid-size-range.component.html',
  styleUrls: ['./sysque-datagrid-size-range.component.scss'],
})
export class SysqueDatagridSizeRangeComponent implements OnInit {
  @Input() title: string;
  @Input() columnAutoWidth: boolean = true;
  @Input() columnHidingEnabled: boolean = true;
  @Input() allowColumnResizing: boolean = true;
  @Input() columnResizingMode: string = 'widget';
  @Input() columnMinWidth: number = 30;
  @Input() showColumnLines: boolean = false;
  @Input() showRowLines: boolean = false;
  @Input() rowAlternationEnabled: boolean = true;
  @Input() selection: SysqueSelectionVM = {
    mode: 'multiple',
    showCheckBoxesMode: 'always'
 };
  @Input() sizeRangeItems: SysqueSizeRangeVM[];
  @Input() height: string = '100%';
  columns: ColumnsData[] = [];

  selectedMinSizeRange: string;
  sizeMinRanges: string[];
  selectedMaxSizeRange: string;
  sizeMaxRanges: string[];
  
  minSelectedItems: SysqueSizeRangeVM[] = [];
  maxSelectedItems: SysqueSizeRangeVM[] = [];

  // selected items in the grid
  selectedItem: SysqueSizeRangeVM[] = [];
  selectedRowKeys: any[] = [];

  ngOnInit(): void {

    this.columns = convertSysqueSizeRangeVMToColumns(this.sizeRangeItems);

    this.sizeMinRanges = this.sizeMaxRanges = [...new Set(this.sizeRangeItems.map(row => row[Object.keys(row)[1]]).map(String))];

    this.selectedItem = this.sizeRangeItems;
  }

  onMinSizeRangeChanged(event: string) {
    this.selectedMinSizeRange = event;
    this.minSelectedItems = getSysqueSizeRangeVMByColumnMinValue(this.sizeRangeItems, parseInt(event));
  }

  onMaxSizeRangeChanged(event: string) {
    this.selectedMaxSizeRange = event;
    this.maxSelectedItems = getSysqueSizeRangeVMByColumnMaxValue(this.sizeRangeItems, parseInt(event));

    this.selectedItem = this.minSelectedItems.filter(item => this.maxSelectedItems.some(maxItem => maxItem.id === item.id));
    this.selectedRowKeys = this.selectedItem.map(item => item.id);
  }

}

