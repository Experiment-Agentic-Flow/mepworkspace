import { ChangeDetectionStrategy, Component, Inject, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { DxLookupOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { combineLatest, Observable, Subject, BehaviorSubject, of } from 'rxjs';
import { delayWhen, filter, map, takeWhile } from 'rxjs/operators';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../../application-services/state.service';
import { TakeoffAuditTrailGridConfigFactory } from './configuration/takeoff-audit-trail-grid-config-factory';

import * as $ from 'jquery';

@Component({
  selector: 'mep-takeoff-audit-trail-grid',
  templateUrl: './takeoff-audit-trail-grid.component.html',
  styleUrls: ['./takeoff-audit-trail-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TakeoffAuditTrailGridComponent implements OnInit {
  isAlive = true;
  gridOptions: MEPGridOptions;
  showDeleteButton = false;
  selectedItemKeys: any[] = [];
  @Input() dataSource: DataSource;

  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  private readonly keyFieldName = 'id';

  constructor(
    private stateService: StateService,
    private gridConfigFactory: TakeoffAuditTrailGridConfigFactory,
    private translocoService: TranslocoService
  ) {
    this.stateService.contentViewType$.pipe(takeWhile(() => this.isAlive)).subscribe((viewType) => {
      this.gridOptions = this.gridConfigFactory.getGridOptions(viewType);
    });

    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = true;
    this.gridOptions.onContentReady = (event) => {
      this.addNoDataText(event);
    };
    this.gridOptions.onEditorPreparing = (event) => this.onEditorPreparing(event);
    this.gridOptions.onToolbarPreparing = (event) => this.onToolbarPreparing(event);
    this.gridOptions.onOptionChanged = (event) => this.onOptionChanged(event);
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);

    window.onresize = () => {
      this.addNoDataText({
        component: this.mepGrid.dxGrid.instance,
      });
    };
  }

  ngOnInit() {
    this.buildDataSource();
  }

  private addNoDataText(event: any) {
    const noDataSpan = $(event.component.element()).find('.dx-datagrid-nodata');

    if (noDataSpan.length > 0) {
      const replaceNoDataSpan = document.createElement('span');
      replaceNoDataSpan.id = 'noDataSpan';
      replaceNoDataSpan.append(`${this.translocoService.translate('estimateTakeoff.grid.noDataText')}`);

      setTimeout(() => {
        noDataSpan.html(replaceNoDataSpan);
      }, 100);
    }
  }

  private buildDataSource() {
    this.gridOptions.dataSource = this.dataSource;
  }

  onToolbarPreparing(e) {
    const items: [{ location: string; template: string; name?: string; click?: any }] = e.toolbarOptions.items;

    items.unshift({
      location: 'before',
      template: 'deleteButtonTemplate'
    });
  }

  onOptionChanged(e) {
    if (e.fullName.indexOf('filterValue') !== -1) {
      debugger;
      const dataGrid = e.component;
      const selectedKeys = dataGrid.getSelectedRowKeys();
      dataGrid.deselectRows(selectedKeys);
      this.selectedItemKeys =[];
      this.showDeleteButton = false;
    }
  }

  onSelectionChanged(e) {
    debugger;
    if (e.selectedRowKeys.length > 0) {
      this.selectedItemKeys =e.selectedRowKeys;
      this.showDeleteButton = true;
    }
  }

  deleteSelectedRow(e) {
    const dxGridInstance = this.mepGrid.dxGrid.instance;
    const selectedRowIndex = dxGridInstance.getRowIndexByKey(this.selectedItemKeys[0]);
    dxGridInstance.deleteRow(selectedRowIndex);
    this.selectedItemKeys = [];
  }

  onEditorPreparing(e) {
    if (e.dataField === 'discountMultiplier' && e.row.data.price === 0) {
      e.component.cancelEditData();
    }
  }

  ngOnDestroy() {
    this.isAlive = false;
  }
}
