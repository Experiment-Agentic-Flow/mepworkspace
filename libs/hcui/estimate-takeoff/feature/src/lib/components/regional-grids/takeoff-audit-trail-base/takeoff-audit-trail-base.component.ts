import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { GridConfig } from '@hcworkspace/hcui/estimate-takeoff/data-access';
@Component({
  selector: 'mep-takeoff-audit-trail-base',
  templateUrl: './takeoff-audit-trail-base.component.html',
  styleUrls: ['./takeoff-audit-trail-base.component.scss']
})
export class TakeoffAuditTrailBaseComponent implements OnInit, OnDestroy {
  alive = true;

  @Input() currencySymbol: string;
  @Input() dataSource: any;

  gridConfig: GridConfig;
  selectedItemKeys: any[] = [];
  showDeleteButton = false;
  @ViewChild('takeoffAuditTrailGrid') takeoffAuditTrailGrid;

  constructor() {}

  ngOnInit() {}

  ngOnDestroy() {
    this.alive = false;
  }

  onOptionChanged(e) {
    if (e.fullName.indexOf('filterValue') !== -1) {
      const dataGrid = e.component;
      const selectedKeys = dataGrid.getSelectedRowKeys();
      dataGrid.deselectRows(selectedKeys);
      this.selectedItemKeys = [];
      this.showDeleteButton = false;
    }
  }

  onToolbarPreparing(e) {
    const items: [{ location: string; template: string; name?: string; click?: any }] = e.toolbarOptions.items;

    items.unshift({
      location: 'before',
      template: 'deleteButtonTemplate'
    });
  }

  onSelectionChanged(e) {
    if (e.selectedRowKeys.length > 0) {
      this.showDeleteButton = true;
      this.selectedItemKeys = e.selectedRowKeys;
    }
  }

  deleteSelectedRow() {
    this.dataSource.store().remove(this.selectedItemKeys[0]);
    this.selectedItemKeys = [];
    this.showDeleteButton = false;
  }
}
