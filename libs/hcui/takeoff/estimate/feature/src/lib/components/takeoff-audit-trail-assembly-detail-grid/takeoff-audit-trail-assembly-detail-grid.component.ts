import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { StateService } from '../../application-services/state.service';
import { AssemblyType, Catalog, CatalogTranslated, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { MEPGridOptions, MEPGridComponent, createExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateLineItem, OriginTranslated } from '@hcworkspace/takeoff/estimate/model';
import { cloneDeep } from 'lodash';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { combineLatest, Subject, take, takeUntil } from 'rxjs';
import { TakeoffAuditTrailAssemblyDetailGridConfigFactory } from './configuration/takeoff-audit-trail-assembly-detail-grid-config-factory';
import { TakeoffAuditTrailGridExtensionMethods } from '../takeoff-audit-trail-grid/configuration/takeoff-audit-trail-grid-extension-methods';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { TakeoffAuditTrailAssemblyDetailGridNaElectricalConfig } from './configuration/takeoff-audit-trail-assembly-detail-grid-na-electrical.config';
import { TakeoffAuditTrailAssemblyDetailGridNaMechanicalConfig } from './configuration/takeoff-audit-trail-assembly-detail-grid-na-mechanical.config';
import { TakeoffAuditTrailAssemblyDetailGridUkConfig } from './configuration/takeoff-audit-trail-assembly-detail-grid-uk.config';
import { TakeoffAuditTrailAssemblyDetailGridColumnDefinition } from './configuration/takeoff-audit-trail-assembly-detail-grid-column-definition';

@Component({
  selector: 'mep-takeoff-audit-trail-assembly-detail-grid', 
  templateUrl: './takeoff-audit-trail-assembly-detail-grid.component.html',
  styleUrl: './takeoff-audit-trail-assembly-detail-grid.component.scss', 
   providers: [
      TakeoffAuditTrailAssemblyDetailGridConfigFactory,   
      TakeoffAuditTrailAssemblyDetailGridNaMechanicalConfig,
      TakeoffAuditTrailAssemblyDetailGridNaElectricalConfig,
      TakeoffAuditTrailAssemblyDetailGridUkConfig,
      TakeoffAuditTrailAssemblyDetailGridColumnDefinition,  
    ],
})
export class TakeoffAuditTrailAssemblyDetailGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent, { static: true }) assemblyDetailGrid: MEPGridComponent;
  @Input() data;
  @Input() estimateId;
  @Input() assemblyLineItemId;
  
  private unsubscribe$ = new Subject<void>();
  private gridState: any;
  wbsTreeActiveNodesDictionary: { [key: string]: WbsNode[] } = {};
  estimateWbsTrees: WorkBreakdownTree[] = [];
 

  dataLoaded = false;
  sourceFilterValues: CatalogTranslated[] = [];
  gridOptions: MEPGridOptions;
  originValues: OriginTranslated[] = [];

  constructor(
    private gridConfigFactory:  TakeoffAuditTrailAssemblyDetailGridConfigFactory,
    private stateService: StateService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private auditTrailAssemblyDetailGridColumnDefinition: TakeoffAuditTrailAssemblyDetailGridColumnDefinition,
  ) { }

  ngOnInit(): void {
    combineLatest([this.stateService.wbsNodes$, this.stateService.estimateWbsTrees$])
    .pipe(takeUntil(this.unsubscribe$))
    .subscribe(([wbsNodes, estimateTrees]) => {
      estimateTrees.forEach((tree) => {
        const categoryNodes = wbsNodes.filter((node) => node.treeId === tree.id);
        this.wbsTreeActiveNodesDictionary[tree.name] = categoryNodes;
      });
    });

    this.stateService.estimateWbsTrees$.pipe(take(1)).subscribe((estimateTrees) => {
      this.estimateWbsTrees = estimateTrees;
    });

    this.estimateTakeoffFacade.getAssemblyLineItemsDetails(this.estimateId, this.assemblyLineItemId);

    this.estimateTakeoffFacade.expandedAssemblyLineItems$.pipe(takeUntil(this.unsubscribe$))
    .subscribe((expandedAssemblyLineItems) => {
      if (!this.dataLoaded && expandedAssemblyLineItems) {
        const lineItem = expandedAssemblyLineItems.find((item) => item.id === this.assemblyLineItemId);
        if (lineItem && this.gridOptions) {
          this.gridOptions.dataSource = lineItem.children;
          this.dataLoaded = true;
          this.assemblyDetailGrid?.dxGrid?.instance.refresh();

        }
      }
    });

    this.stateService.contentViewType$.pipe(takeUntil(this.unsubscribe$))
    .subscribe((viewType) => {
      const options = this.gridConfigFactory.getGridOptions(viewType);
      this.gridOptions =  cloneDeep(options);
      this.sourceFilterValues = this.gridConfigFactory.getSourceFilterValues(viewType);
      this.originValues = this.gridConfigFactory.getOriginValues();
      this.createGridOptions();
    });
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
    
  getWbsTreeNameFromDatafield(dataField: string) {
    if (dataField === 'workBreakdown1') {
      return 'Work Breakdown';
    } else {
      const fieldName = dataField.charAt(0).toUpperCase() + dataField.slice(1);
      return fieldName;
    }
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
 
}