import { length1 } from './../../../../../../../../teklamep/shared/data-access-msds/src/lib/services/msds.attributes';
import { ChangeDetectorRef, Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { GridConfig } from '../../../models/grid-config';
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

  onContentReady(e){
      this.selectedItemKeys = [];
      this.showDeleteButton = false;
      var dataGrid = e.component;
      var keys = dataGrid.getSelectedRowKeys();
      dataGrid.deselectRows(keys);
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
