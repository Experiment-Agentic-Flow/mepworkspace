import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MEPGridOptions, MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { cloneDeep } from 'lodash';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { Subject, takeUntil } from 'rxjs';
import { TakeoffAuditTrailTypicalDetailGridColumnDefinition } from './configuration/takeoff-audit-trail-typical-detail-grid-column-definition';
import { TakeoffAuditTrailTypicalDetailGridConfig } from './configuration/takeoff-audit-trail-typical-detail-grid.config';

@Component({
  selector: 'mep-takeoff-audit-trail-typical-detail-grid', 
  templateUrl: './takeoff-audit-trail-typical-detail-grid.component.html',
  styleUrl: './takeoff-audit-trail-typical-detail-grid.component.scss', 
   providers: [
      TakeoffAuditTrailTypicalDetailGridColumnDefinition,  
      TakeoffAuditTrailTypicalDetailGridConfig,
    ],
})
export class TakeoffAuditTrailTypicalDetailGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent, { static: true }) typicalDetailGrid: MEPGridComponent;
  @Input() data;
  @Input() estimateId;
  @Input() typicalLineItemId;
  
  unsubscribe$ = new Subject<void>();  
  gridOptions: MEPGridOptions;
  dataLoaded = false;

  constructor(
    private gridConfig: TakeoffAuditTrailTypicalDetailGridConfig,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
  ) { }

  ngOnInit(): void {
    const options = this.gridConfig.options;
    this.gridOptions =  cloneDeep(options);
    this.createGridOptions();

   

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

  refreshGrid() {
    this.typicalDetailGrid?.dxGrid?.instance.refresh();
  }
  

  private createGridOptions() {  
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
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
 
}