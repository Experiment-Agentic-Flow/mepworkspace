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
})
export class TakeoffAuditTrailAssemblyDetailGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent, { static: true }) assemblyDetailGrid: MEPGridComponent;
  @Input() data;
  @Input() estimateId;
  @Input() assemblyLineItemId;
  
  private unsubscribe$ = new Subject<void>();  
  sourceFilterValues: CatalogTranslated[] = [];
  gridOptions: MEPGridOptions;
  originValues: OriginTranslated[] = [];
  dataLoaded = false;

  constructor(
    private gridConfig: TakeoffAuditTrailAssemblyDetailGridConfig,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private auditTrailAssemblyDetailGridColumnDefinition: TakeoffAuditTrailAssemblyDetailGridColumnDefinition,
  ) { }

  ngOnInit(): void {
    this.estimateTakeoffFacade.getAssemblyLineItemsDetails(this.estimateId, this.assemblyLineItemId);

    this.estimateTakeoffFacade.expandedAssemblyLineItems$.pipe(takeUntil(this.unsubscribe$))
    .subscribe((expandedAssemblyLineItems) => {
      if (!this.dataLoaded && expandedAssemblyLineItems) {
        const lineItem = expandedAssemblyLineItems.find((item) => item.id === this.assemblyLineItemId);
        if (lineItem && this.gridOptions) {
          this.gridOptions.dataSource = lineItem.children;
          //Stop the grids from keep refreshing when scrolling the main audit trail grid
          this.dataLoaded = true;          
          this.assemblyDetailGrid?.dxGrid?.instance.refresh();
        }
      }
    });

    const options = this.gridConfig.options;
    this.gridOptions =  cloneDeep(options);
    this.createGridOptions();
  }

   getCountLengthInfo(cellData) {
      let quantityToDisplay = null;
      let isReadOnlyCell = false;
      let shouldDisplayAnnotationIcon = true;
  
      const currentLineItem: EstimateLineItem = cellData.data;
      const columnName = cellData.column.name;
      const isWithAnnotation = !!currentLineItem.annotationGroupId;
      const isTypicalData = currentLineItem?.catalog === Catalog.Typical;
  
      switch (columnName) {
        case 'count': {
          if (
            AssemblyType.Count === currentLineItem.assemblyType ||
            AssemblyType.LengthAndCount === currentLineItem.assemblyType
          ) {
            quantityToDisplay = currentLineItem.assemblyCount;
          } else if (currentLineItem.measureType.toLowerCase() === ItemMeasureType.Count) {
            quantityToDisplay = currentLineItem.quantity;
          } else {
            isReadOnlyCell = true;
            shouldDisplayAnnotationIcon = false;
          }
          break;
        }
        case 'length': {
          if (
            AssemblyType.Length === currentLineItem.assemblyType ||
            AssemblyType.LengthAndCount === currentLineItem.assemblyType
          ) {
            quantityToDisplay = currentLineItem.assemblyLength;
          } else if (currentLineItem.measureType.toLowerCase() === ItemMeasureType.Length) {
            quantityToDisplay = currentLineItem.quantity;
          } else {
            isReadOnlyCell = true;
            shouldDisplayAnnotationIcon = false;
          }
          break;
        }
      }
  
      isReadOnlyCell = isReadOnlyCell || isWithAnnotation || isTypicalData;
      const showAnnotation = shouldDisplayAnnotationIcon && isWithAnnotation;
  
      return [quantityToDisplay, isReadOnlyCell, showAnnotation];
    }
 

  lengthAndCountCellLookupData = (cell) => {
    const lengthColumn = this.auditTrailAssemblyDetailGridColumnDefinition.length.dataField;
    const countColumn = this.auditTrailAssemblyDetailGridColumnDefinition.count.dataField;
    let quantityToDisplay = null;
    let isReadOnlyCell = false;
    let showAnnotation = false;

    switch (cell.column.name) {
      case lengthColumn:
      case countColumn: {
        [quantityToDisplay, isReadOnlyCell, showAnnotation] = this.getCountLengthInfo(cell);
        return {
          cellText: quantityToDisplay,
          isReadOnly: isReadOnlyCell,
          showAnnotationIcon: showAnnotation,
        };
      }
    }
  };

  private createGridOptions() {  
    this.gridOptions.width = '70%';  
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = false;
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.allowColumnReordering = false;
    this.gridOptions.filterRow.showOperationChooser = true;
    this.gridOptions.extensionMethods = createExtensionMethods(<TakeoffAuditTrailGridExtensionMethods>{
        lengthAndCountCellLookupData: this.lengthAndCountCellLookupData,
    });
   
    this.gridOptions.selection.showRowSelector = true;  
    this.gridOptions.toolbarOptions.visible = false;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
 
}