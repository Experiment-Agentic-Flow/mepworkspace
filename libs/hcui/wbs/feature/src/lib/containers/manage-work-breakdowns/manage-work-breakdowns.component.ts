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
import { TranslocoService } from '@ngneat/transloco';
import { contains } from 'jquery';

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

  constructor(
    private wbsFacade: WbsFacade, 
    private wbsStateService: WbsStateService,
    private translocoService: TranslocoService
    ) {
    this.isWbsUpdateInProgress$ = this.wbsFacade.isWbsUpdateInProgress$;
    
  }

  ngOnInit() {
    this.updateDataSource();
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.editing.mode = 'row';
    //this.gridOptions.editing.allowAdding = true;
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.paging.enabled = true;
    this.gridOptions.onToolbarPreparing = (event) => this.onToolbarPreparing(event);
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
    this.gridOptions.onRowRemoved = () => this.onRowRemoved(); 

    this.gridOptions.onRowValidating =(param) => this.logEvent('RowValidating',param);
    this.gridOptions.onRowValidating = (param) =>this.onRowValidating(param);

    this.gridOptions.onEditorPreparing = (param) => this.logEvent('EditingStart',param);
    this.gridOptions.onEditingStart = (param) => this.logEvent('EditingStart',param)
    this.gridOptions.onInitNewRow =(param) =>this.logEvent('InitNewRow',param)
    this.gridOptions.onRowInserting = (param) =>this.logEvent('RowInserting',param)
    this.gridOptions.onRowInserted =(param) =>this.logEvent('RowInserted',param)
    this.gridOptions.onRowUpdating =(param) =>this.logEvent('RowUpdating',param)
    this.gridOptions.onRowRemoving =(param) =>this.logEvent('RowRemoving',param)
    this.gridOptions.onRowRemoved =(param) =>this.logEvent('RowRemoved',param)
    this.gridOptions.onSaving =(param) =>this.logEvent('Saving',param)
    this.gridOptions.onRowUpdated =(param) =>this.logEvent('RowUpdated',param)
    this.gridOptions.onSaved = (param) => this.logEvent('Saved',param)
    this.gridOptions.onEditCanceling = (param) =>this.logEvent('EditCanceling',param)
    this.gridOptions.onEditCanceled = (param) =>this.logEvent('EditCanceled',param)

   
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
    const nodeIndex = this.nodesToBeAdded.findIndex(node => node.nodeName === selectedNode.nodeName)
    if(nodeIndex!=-1){
      this.nodesToBeAdded.splice(nodeIndex,1);
    }
    dxGridInstance.deleteRow(selectedRowIndex);
    this.selectedItemKeys = [];
  }

  onAddNode() {
    const dxGridInstance = this.mepGrid.dxGrid.instance;
    dxGridInstance.addRow();
  }

  private resetNodesList() {
    this.nodesToBeDeleted = [];
  }  
  
  onRowValidating(e) {
    const beginEndSpacess = /^\s*$/;
    
    if(e.newData.nodeName === undefined || beginEndSpacess.test(e.newData.nodeName)) {
      e.errorText = this.translocoService.translate('workBreakdownStructure.WorkBreakdownValidations.emptyTagName');
      e.isValid = false;
      return;
    }

    const nodeNameTrimed = e.newData.nodeName.replace(/\s{2,}/g, ' ').trim();
    const existInWbsNodes = this.wbsNodes.findIndex(node => node.nodeName === nodeNameTrimed);
    const existInNodesToBeAdded = this.nodesToBeAdded.findIndex(node => node.nodeName === nodeNameTrimed);

    if( existInWbsNodes != -1|| existInNodesToBeAdded !=-1) {
      e.errorText = this.translocoService.translate('workBreakdownStructure.WorkBreakdownValidations.alreadyExist');
      e.isValid = false;
      return;
    }
    let nodeIndex:number;

    const existInNodesToBeDeleted = this.nodesToBeAdded.findIndex(node => node.nodeName === nodeNameTrimed);
    if(existInNodesToBeDeleted !=-1) {
      let deletedNode = this.nodesToBeDeleted.splice(nodeIndex);
      deletedNode[0].deleted=false;
      this.nodesToBeAdded.push(deletedNode[0])
      return;
    }
    //Create the new node with tagName from e.newData.nodeName TODO find the real id and properties
     const newNode: WbsNode =  {id:null, nodeName: nodeNameTrimed, treeId: this.customerForestId , forestId: this.regionIndustryReferenceTreeId };
     this.nodesToBeAdded.push(newNode);
}
findNodeByTagName(array, value) {
  for (var i = 0; i < array.length; i++) {
      if (array[i]["nodeName"] === value) {
          return i;
      }
  }
  return -1;
}
  ngOnDestroy() {
    this.isAlive = false;
    this.wbsFacade.toggleManageWbsSlider(false);
  }
  logEvent(msg:String, param){
    console.log(msg, param)
  }
}

