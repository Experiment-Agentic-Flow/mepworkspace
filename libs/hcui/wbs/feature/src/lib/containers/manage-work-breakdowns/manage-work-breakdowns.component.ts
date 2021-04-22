import { WbsFacade } from './../../../../../data-access/src/lib/+state/wbs.facade';
import { Component, Input, Output, EventEmitter, OnInit, OnChanges, ViewChild } from '@angular/core';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { BehaviorSubject } from 'rxjs';
import { createColumnOptions, createGridOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-manage-work-breakdowns',
  templateUrl: './manage-work-breakdowns.component.html',
  styleUrls: ['./manage-work-breakdowns.component.scss'],
})
export class ManageWorkBreakdownsComponent implements OnInit, OnChanges {
  @Input() isSliderOpened: boolean;
  @Input('panelHeight') public panelHeight: string = null;
  @Input('panelTopPosition') public panelTopPosition: string = null;

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  tagName = createColumnOptions({
    dataField: 'nodeName',
    cssClass: 'read-only-cell',
    caption: 'Tag name',
  });
  gridOptions: MEPGridOptions = createGridOptions({
    columns: [this.tagName],
  });

  dataSource: DataSource;
  selectedItemKeys: any[] = [];
  nodesToBeDeleted: WbsNode[] = [];
  wbsNodes: WbsNode[];

  private isEnableDeleteButtonSource: BehaviorSubject<boolean> = new BehaviorSubject(false);
  isEnableDeleteButton$ = this.isEnableDeleteButtonSource.asObservable();

  constructor(private wbsFacade: WbsFacade) {}

  ngOnInit() {
    this.wbsFacade.customerWbsNodes$.pipe(take(1)).subscribe((customerWbsNodes) => {
      this.wbsNodes = customerWbsNodes;
    });

    this.updateDataSource();
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.onToolbarPreparing = (event) => this.onToolbarPreparing(event);
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
    this.gridOptions.onRowRemoved = () => this.onRowRemoved();
  }

  ngOnChanges() {
    this.updateDataSource();
  }

  onCancel() {
    this.wbsFacade.toggleManageWbsSlider(false);
  }

  updateDataSource() {
    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: this.wbsNodes,
      }),
    });
    this.gridOptions.dataSource = this.dataSource;
  }

  onToolbarPreparing(event) {
    const items: [{ location: string; template: string; name?: string; click?: any }] = event?.toolbarOptions?.items;
    items.unshift({
      location: 'before',
      template: 'deleteButtonTemplate'
    });
  }

  onSelectionChanged(event) {
    if (event?.selectedRowKeys?.length > 0) {
      this.selectedItemKeys = event.selectedRowKeys;
      this.isEnableDeleteButtonSource.next(true);
    }
  }

  // Temporary work until real Save will be implemented
  onSave() {
    console.log("Deleted nodes: ");
    console.log(this.nodesToBeDeleted);
  }

  onRowRemoved() {
    this.isEnableDeleteButtonSource.next(false);
  }

  private deleteSelectedNode() {
    const dxGridInstance = this.mepGrid.dxGrid.instance;
    const selectedRowIndex = dxGridInstance.getRowIndexByKey(this.selectedItemKeys[0]);

    const selectedRowsData = dxGridInstance.getSelectedRowsData();
    const selectedNode: WbsNode = selectedRowsData[0];
    this.nodesToBeDeleted.push(selectedNode);

    dxGridInstance.deleteRow(selectedRowIndex);
    this.selectedItemKeys = [];
  }
}
