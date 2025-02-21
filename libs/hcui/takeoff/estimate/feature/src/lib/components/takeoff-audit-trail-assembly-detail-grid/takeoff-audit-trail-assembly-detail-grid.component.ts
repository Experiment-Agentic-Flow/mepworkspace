import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { StateService } from '../../application-services/state.service';
import { AssemblyType, Catalog, CatalogTranslated, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { MEPGridOptions, MEPGridComponent, createExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateLineItem, OriginTranslated } from '@hcworkspace/takeoff/estimate/model';
import { cloneDeep, take } from 'lodash';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { Subject, takeUntil } from 'rxjs';
import { TakeoffAuditTrailGridExtensionMethods } from '../takeoff-audit-trail-grid/configuration/takeoff-audit-trail-grid-extension-methods';
import { TakeoffAuditTrailAssemblyDetailGridColumnDefinition } from './configuration/takeoff-audit-trail-assembly-detail-grid-column-definition';
import { TakeoffAuditTrailAssemblyDetailGridConfig } from './configuration/takeoff-audit-trail-assembly-detail-grid.config';

@Component({
  selector: 'mep-takeoff-audit-trail-assembly-detail-grid', 
  templateUrl: './takeoff-audit-trail-assembly-detail-grid.component.html',
  styleUrl: './takeoff-audit-trail-assembly-detail-grid.component.scss', 
   providers: [
      TakeoffAuditTrailAssemblyDetailGridColumnDefinition,  
      TakeoffAuditTrailAssemblyDetailGridConfig,
    ],
  standalone: false
})
export class TakeoffAuditTrailAssemblyDetailGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent, { static: true }) assemblyDetailGrid: MEPGridComponent;
  @Input() data;
  @Input() estimateId;
  @Input() assemblyLineItemId;
  
  unsubscribe$ = new Subject<void>();  
  gridOptions: MEPGridOptions;
  dataLoaded = false;

  constructor(
    private gridConfig: TakeoffAuditTrailAssemblyDetailGridConfig,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
  ) { }

  ngOnInit(): void {
    const options = this.gridConfig.options;
    this.gridOptions =  cloneDeep(options);
    this.createGridOptions();

   

    this.estimateTakeoffFacade.auditTrailExpandedRowDetails$.pipe(takeUntil(this.unsubscribe$))
    .subscribe((assemblyDetails) => {
      if (assemblyDetails) {
        const lineItem = assemblyDetails.find((item) => item.lineItemId === this.assemblyLineItemId);
        if (lineItem?.rowUpdated === false) {
          if (this.dataLoaded === false) {
            this.gridOptions.dataSource = lineItem.lineItems;
            //Stop all the rows from refreshing when a new row is expanded
            this.dataLoaded = true;          
            this.refreshGrid();
          }
        }
        else{
          this.estimateTakeoffFacade.getAssemblyLineItemsDetails(this.estimateId, this.assemblyLineItemId);
          this.dataLoaded = false; 
        }
      }
      else{
        this.estimateTakeoffFacade.getAssemblyLineItemsDetails(this.estimateId, this.assemblyLineItemId);
        this.dataLoaded = false; 
      }
    });
  }

  refreshGrid() {
    this.assemblyDetailGrid?.dxGrid?.instance.refresh();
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