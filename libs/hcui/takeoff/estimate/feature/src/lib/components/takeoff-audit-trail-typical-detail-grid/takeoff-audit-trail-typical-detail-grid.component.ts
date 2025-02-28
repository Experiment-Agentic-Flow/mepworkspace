import { Component, Input, OnChanges, OnDestroy, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { MEPGridOptions, MEPGridComponent, createExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { cloneDeep } from 'lodash';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { Subject, take, takeUntil } from 'rxjs';
import { TakeoffAuditTrailTypicalDetailGridColumnDefinition } from './configuration/takeoff-audit-trail-typical-detail-grid-column-definition';
import { TakeoffAuditTrailTypicalDetailGridConfig } from './configuration/takeoff-audit-trail-typical-detail-grid.config';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { TakeoffAuditTrailTypicalDetailGridExtensionMethods } from './configuration/takeoff-audit-trail-typical-detail-grid-extension-methods';

@Component({
  selector: 'mep-takeoff-audit-trail-typical-detail-grid', 
  templateUrl: './takeoff-audit-trail-typical-detail-grid.component.html',
  styleUrl: './takeoff-audit-trail-typical-detail-grid.component.scss', 
   providers: [
      TakeoffAuditTrailTypicalDetailGridColumnDefinition,  
      TakeoffAuditTrailTypicalDetailGridConfig,
      EstimateTakeoffFacade,
    ],
})
export class TakeoffAuditTrailTypicalDetailGridComponent implements OnInit, OnDestroy, OnChanges {
  @ViewChild(MEPGridComponent, { static: true }) typicalDetailGrid: MEPGridComponent;
  @Input() data;
  @Input() estimateId;
  @Input() typicalLineItemId;
  
  unsubscribe$ = new Subject<void>();  
  gridOptions: MEPGridOptions;
  dataLoaded = false;
  wbsTreeActiveNodesDictionary: { [key: string]: WbsNode[] } = {};
  selectedWbsCategoryName: string;
  estimateWbsTrees: WorkBreakdownTree[] = [];

  constructor(
    private gridConfig: TakeoffAuditTrailTypicalDetailGridConfig,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private takeoffAuditTrailTypicalDetailGridColumnDefinition: TakeoffAuditTrailTypicalDetailGridColumnDefinition,
    private hcuiEstimatesApi: HcuiEstimatesApi,
    ) { }

  ngOnInit(): void {
    this.hcuiEstimatesApi.estimateWbsTreeList$.pipe(take(1)).subscribe((estimateTrees) => {
      this.estimateWbsTrees = estimateTrees;
    });

    this.estimateTakeoffFacade.auditTrailExpandedRowDetails$.pipe(takeUntil(this.unsubscribe$))
    .subscribe((typicalDetails) => {
      if (typicalDetails) {
        const lineItem = typicalDetails.find((item) => item.lineItemId === this.typicalLineItemId);
        if (lineItem?.rowUpdated === false) {
          if (this.dataLoaded === false) {
            const lineItems = [...lineItem.lineItems];
            lineItems.sort((a, b) => new Date(b.metadata.createdDate).getTime() - new Date(a.metadata.createdDate).getTime());

            this.gridOptions.dataSource = lineItems;
            //Stop all the rows from refreshing when a new row is expanded
            this.dataLoaded = true;          
            this.refreshGrid();
          }
        }
        else{
          this.estimateTakeoffFacade.getTypicalLineItemsDetails(this.estimateId, this.typicalLineItemId);
          this.dataLoaded = false; 
        }
      }
      else{
        this.estimateTakeoffFacade.getTypicalLineItemsDetails(this.estimateId, this.typicalLineItemId);
        this.dataLoaded = false; 
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.selectedWbsCategory?.currentValue) {
      const wbsCategoryName = changes.selectedWbsCategory.currentValue.name;
      this.selectedWbsCategoryName = wbsCategoryName;
    }
    this.createGridOptions();
  }

  loadWbsLookUpData = (cell) => {
    const treeName = this.getWbsTreeNameFromDatafield(cell.column.dataField);
    const activeCategoryNodes: WbsNode[] = this.wbsTreeActiveNodesDictionary[treeName] ?? [];
    const categoryColor = this.estimateWbsTrees.find((tree) => tree.name === treeName)?.color;
    const wbsColumn = this.takeoffAuditTrailTypicalDetailGridColumnDefinition.wbsColumns.find((col) => col.name === cell.column.name);

    if (cell.column.name?.toLowerCase() === this.selectedWbsCategoryName?.toLocaleLowerCase()) {
      return {
        isHidden: true,
      };
    }

    if (cell.column.name === wbsColumn?.name) {
      return {
        wbsNodes: activeCategoryNodes,
        color: categoryColor,
      };
    }
  };

  getWbsTreeNameFromDatafield(dataField: string) {
    if (dataField === 'workBreakdown1') {
      return 'Work Breakdown';
    } else {
      const fieldName = dataField.charAt(0).toUpperCase() + dataField.slice(1);
      return fieldName;
    }
  }


  refreshGrid() {
    this.typicalDetailGrid?.dxGrid?.instance.refresh();
  }

  private createGridOptions() {  
    const options = this.gridConfig.options;
    this.gridOptions =  cloneDeep(options);
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = false;
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.allowColumnReordering = false;
    this.gridOptions.filterRow.showOperationChooser = true;
    this.gridOptions.selection.showRowSelector = true;  
    this.gridOptions.toolbarOptions.visible = false;
    this.gridOptions.extensionMethods = createExtensionMethods(<TakeoffAuditTrailTypicalDetailGridExtensionMethods>{
      loadWbsLookUpData: this.loadWbsLookUpData,
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
 
}