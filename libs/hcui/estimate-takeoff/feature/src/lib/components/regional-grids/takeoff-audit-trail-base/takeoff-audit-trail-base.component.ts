import { DxDataGridComponent } from 'devextreme-angular';
import { TranslocoService } from '@ngneat/transloco';
import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ToastService } from '@hcworkspace/utils-common';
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
  @ViewChild('takeoffAuditTrailGrid') takeoffAuditTrailGrid: DxDataGridComponent;

  constructor(private toastService: ToastService, private translocoService: TranslocoService) {}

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
    const dxGridInstance = this.takeoffAuditTrailGrid.instance;
    const selectedRowIndex = dxGridInstance.getRowIndexByKey(this.selectedItemKeys[0]);
    dxGridInstance.deleteRow(selectedRowIndex);
    this.selectedItemKeys = [];
  }

  onRowRemoved(e) {
    const itemDescription = e.data.itemDescription;
    this.toastService.createToast(this.translocoService.translate('estimateTakeoff.deleteItem.successDelete', { itemDescription }), 'success');
    this.showDeleteButton = false;
  }
}
