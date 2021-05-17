import { combineLatest, Observable } from 'rxjs';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { Component, Input, OnInit, OnChanges, ViewChild, OnDestroy } from '@angular/core';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { BehaviorSubject } from 'rxjs';
import { createColumnOptions, createGridOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { map, switchMap, take, takeWhile } from 'rxjs/operators';
import { cloneDeep } from 'lodash';

@Component({
  selector: 'mep-manage-work-breakdowns',
  templateUrl: './manage-work-breakdowns.component.html',
  styleUrls: ['./manage-work-breakdowns.component.scss'],
})
export class ManageWorkBreakdownsComponent implements OnInit, OnChanges, OnDestroy {
  @Input() isSliderOpened: boolean;
  @Input('panelHeight') public panelHeight: string = null;
  @Input('panelTopPosition') public panelTopPosition: string = null;

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  tagName = createColumnOptions({
    dataField: 'nodeName',
    cssClass: 'read-only-cell',
    caption: 'Tag name',
    allowEditing: true,
  });
  gridOptions: MEPGridOptions = createGridOptions({
    columns: [this.tagName],
  });

  customerForestId: string;
  isAlive = true;
  isWbsUpdateInProgress$: Observable<boolean>;
  dataSource: DataSource;
  selectedItemKeys: string[] = [];
  nodesToBeDeleted: WbsNode[] = [];
  nodesToBeAdded: WbsNode[] = [];
  regionIndustryReferenceTreeId: string;
  wbsNodes: WbsNode[];

  private isEnableDeleteButtonSource: BehaviorSubject<boolean> = new BehaviorSubject(false);
  isEnableDeleteButton$ = this.isEnableDeleteButtonSource.asObservable();

  constructor(private wbsFacade: WbsFacade, private wbsStateService: WbsStateService) {
    this.isWbsUpdateInProgress$ = this.wbsFacade.isWbsUpdateInProgress$;
  }

  ngOnInit() {
    this.updateDataSource();
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.editing.mode = 'row';
    this.gridOptions.editing.allowAdding = true;
    this.gridOptions.paging.enabled = true;
    this.gridOptions.onToolbarPreparing = (event) => this.onToolbarPreparing(event);
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
    this.gridOptions.onRowRemoved = () => this.onRowRemoved();

    this.gridOptions.onEditorPreparing = (event) => this.logEvent('EditingStart');
    this.gridOptions.onEditingStart = () => this.logEvent('EditingStart')
    this.gridOptions.onInitNewRow =(param) =>this.logEvent('InitNewRow')
    this.gridOptions.onRowInserting = (param) =>this.logEvent('RowInserting')
    this.gridOptions.onRowInserted =(param) =>this.logEvent('RowInserted')
    this.gridOptions.onRowUpdating =(param) =>this.logEvent('RowUpdating')
    this.gridOptions.onRowRemoving =(param) =>this.logEvent('RowRemoving')
    this.gridOptions.onRowRemoved =(param) =>this.logEvent('RowRemoved')
    this.gridOptions.onSaving =(param) =>this.logEvent('Saving')
    this.gridOptions.onRowUpdated =(param) =>this.logEvent('RowUpdated')
    this.gridOptions.onSaved = (param) => this.logEvent('Saved')
    this.gridOptions.onEditCanceling = (param) =>this.logEvent('EditCanceling')
    this.gridOptions.onEditCanceled = (param) =>this.logEvent('EditCanceled')

    this.gridOptions.onRowValidating = (param) =>this.logEvent('EditCanceled');
    this.wbsFacade.customerForestId$.pipe(take(1)).subscribe((customerForestId) => {
      this.customerForestId = customerForestId;
    });

    combineLatest([this.wbsStateService.estimateRegion$, this.wbsStateService.estimateIndustry$])
      .pipe(
        switchMap(([region, industry]) => {
          return this.wbsFacade
            .getWbsReferenceData(region, industry, 'Work Breakdown')
            .pipe(map((referenceTree) => referenceTree?.treeId));
        })
      )
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((treeId) => {
        this.regionIndustryReferenceTreeId = treeId;
      });
  }

  ngOnChanges() {
    this.updateDataSource();
  }

  onCancel() {
    this.resetNodesList();
    this.wbsFacade.toggleManageWbsSlider(false);
  }

  updateDataSource() {
    this.wbsFacade.customerWbsNodes$.pipe(take(1)).subscribe((customerWbsNodes) => {
      this.wbsNodes = cloneDeep(customerWbsNodes);
    });

    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [...this.wbsNodes],
      }),
    });
    this.gridOptions.dataSource = this.dataSource;
  }

  onToolbarPreparing(event) {
    const items: [{ location: string; template: string; name?: string; click?: any }] = event.toolbarOptions.items;
    items.unshift({
      location: 'before',
      template: 'editButtonsTemplate'
    });
  }

  onSelectionChanged(event) {
    if (event?.selectedRowKeys?.length > 0) {
      this.selectedItemKeys = event.selectedRowKeys;
      this.isEnableDeleteButtonSource.next(true);
    }
  }

  onSave() {
    this.wbsFacade.bulkUpdateNodes(this.nodesToBeDeleted, this.customerForestId, this.regionIndustryReferenceTreeId);
    this.resetNodesList();
  }

  onRowRemoved() {
    this.isEnableDeleteButtonSource.next(false);
  }

  deleteSelectedNode() {
    const dxGridInstance = this.mepGrid.dxGrid.instance;
    const selectedRowIndex = dxGridInstance.getRowIndexByKey(this.selectedItemKeys[0]);

    const selectedRowsData = dxGridInstance.getSelectedRowsData();
    const selectedNode: WbsNode = selectedRowsData[0];
    selectedNode.deleted = true;
    this.nodesToBeDeleted.push(selectedNode);

    dxGridInstance.deleteRow(selectedRowIndex);
    this.selectedItemKeys = [];
  }

  /*onAddNode() {
    const dxGridInstance = this.mepGrid.dxGrid.instance;
    const selectedRowIndex = dxGridInstance.getRowIndexByKey(this.selectedItemKeys[0]);

    const selectedRowsData = dxGridInstance.getSelectedRowsData();
    const selectedNode: WbsNode = selectedRowsData[0];
    
    this.wbsNodes.push(selectedNode);
    dxGridInstance.addRow()
    this.selectedItemKeys = [];
  }*/

  private resetNodesList() {
    this.nodesToBeDeleted = [];
  }  
  
/*  onInitNewRow(e){
    const newNode: WbsNode =  {id:'3', nodeName: 'customNode', treeId:'2', forestId: '4'};
    this.wbsNodes.push(newNode);
    e.data.tagName.dataField = newNode.nodeName;
  }

  onEditorPreparing(event){
    event.data.tagName.dataField = 'bob'
  }
  */
  ngOnDestroy() {
    this.isAlive = false;
    this.wbsFacade.toggleManageWbsSlider(false);
  }
  logEvent(param){
    console.log(param)
  }
}