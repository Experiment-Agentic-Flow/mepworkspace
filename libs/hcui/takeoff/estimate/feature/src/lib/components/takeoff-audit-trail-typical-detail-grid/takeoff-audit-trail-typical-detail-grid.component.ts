import { Component, inject, Input, OnDestroy, OnInit, TemplateRef, ViewChild, ViewContainerRef } from '@angular/core';
import {
  MEPGridOptions,
  MEPGridComponent,
  createExtensionMethods,
  MEPGridHelperService,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { cloneDeep } from 'lodash';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { Subject, take, takeUntil } from 'rxjs';
import { TakeoffAuditTrailTypicalDetailGridColumnDefinition } from './configuration/takeoff-audit-trail-typical-detail-grid-column-definition';
import { TakeoffAuditTrailTypicalDetailGridConfig } from './configuration/takeoff-audit-trail-typical-detail-grid.config';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { TakeoffAuditTrailTypicalDetailGridExtensionMethods } from './configuration/takeoff-audit-trail-typical-detail-grid-extension-methods';
import { EstimateItemUpdateNotificationsService } from '@hcworkspace/hcui/takeoff/core/data-access';

@Component({
  selector: 'mep-takeoff-audit-trail-typical-detail-grid',
  templateUrl: './takeoff-audit-trail-typical-detail-grid.component.html',
  styleUrl: './takeoff-audit-trail-typical-detail-grid.component.scss',
  providers: [
    TakeoffAuditTrailTypicalDetailGridColumnDefinition,
    TakeoffAuditTrailTypicalDetailGridConfig,
    EstimateTakeoffFacade,
  ],
  standalone: false,
})
export class TakeoffAuditTrailTypicalDetailGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent, { static: true }) typicalDetailGrid: MEPGridComponent;
  @ViewChild('noItemsTemplate') noItemsTemplate: TemplateRef<any>;
  @Input() data;
  @Input() estimateId;
  @Input() typicalLineItemId;

  unsubscribe$ = new Subject<void>();
  gridOptions: MEPGridOptions;
  dataLoaded = false;
  wbsTreeActiveNodesDictionary: { [key: string]: WbsNode[] } = {};
  estimateWbsTrees: WorkBreakdownTree[] = [];
  selectedWbsCategoryName: string = '';
  hasItems = false;

  private estimateItemUpdateNotificationsService = inject(EstimateItemUpdateNotificationsService);

  constructor(
    private gridConfig: TakeoffAuditTrailTypicalDetailGridConfig,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private takeoffAuditTrailTypicalDetailGridColumnDefinition: TakeoffAuditTrailTypicalDetailGridColumnDefinition,
    private hcuiEstimatesApi: HcuiEstimatesApi,
    private mepGridHelperService: MEPGridHelperService,
    private viewContainerRef: ViewContainerRef
  ) {}

  ngOnInit(): void {
    this.createGridOptions();
    this.hcuiEstimatesApi.estimateWbsTreeList$.pipe(take(1)).subscribe((estimateTrees) => {
      this.estimateWbsTrees = estimateTrees;
    });

    this.estimateTakeoffFacade.auditTrailExpandedRowDetails$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((typicalDetails) => {
        if (typicalDetails) {
          const lineItem = typicalDetails.find((item) => item.lineItemId === this.typicalLineItemId);
          if (lineItem?.rowUpdated === false) {
            if (this.dataLoaded === false) {
              var lineItems = structuredClone(lineItem?.lineItems);
              this.hasItems = lineItems.length > 0;
              lineItems.sort(
                (a, b) => new Date(b.metadata.createdDate).getTime() - new Date(a.metadata.createdDate).getTime()
              );

              this.selectedWbsCategoryName = lineItem.selectedWbsCategoryName;
              this.gridOptions.dataSource = lineItems;
              //Stop all the rows from refreshing when a new row is expanded
              this.dataLoaded = true;
              this.refreshGrid();
            }
          } else {
            this.estimateTakeoffFacade.getTypicalLineItemsDetails(this.estimateId, this.typicalLineItemId);
            this.dataLoaded = false;
          }
        } else {
          this.estimateTakeoffFacade.getTypicalLineItemsDetails(this.estimateId, this.typicalLineItemId);
          this.dataLoaded = false;
        }
      });
  }

  loadWbsLookUpData = (cell) => {
    const treeName = this.getWbsTreeNameFromDatafield(cell.column.dataField);
    const activeCategoryNodes: WbsNode[] = this.wbsTreeActiveNodesDictionary[treeName] ?? [];
    const categoryColor = this.estimateWbsTrees.find((tree) => tree.name === treeName)?.color;
    const wbsColumn = this.takeoffAuditTrailTypicalDetailGridColumnDefinition.wbsColumns.find(
      (col) => col.name === cell.column.name
    );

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
    this.gridOptions = cloneDeep(options);
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = false;
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.allowColumnReordering = false;
    this.gridOptions.filterRow.showOperationChooser = true;
    this.gridOptions.selection.showRowSelector = false;
    this.gridOptions.toolbarOptions.visible = false;
    this.gridOptions.extensionMethods = createExtensionMethods(<TakeoffAuditTrailTypicalDetailGridExtensionMethods>{
      loadWbsLookUpData: this.loadWbsLookUpData,
    });
    this.gridOptions.onContentReady = (e) => this.onContentReady(e);
    this.gridOptions.onRowUpdated = (e) => this.onRowUpdated(e);
    this.gridOptions.onRowUpdating = (e) => this.onRowUpdating(e);
  }

  onContentReady(e) {
    if (!this.hasItems) {
      this.gridOptions.height = 300;
      this.mepGridHelperService.replaceNoDataElement(
        this.typicalDetailGrid.dxGrid.instance,
        this.viewContainerRef,
        this.noItemsTemplate
      );
    }
  }

  onRowUpdated(_) {
    this.estimateItemUpdateNotificationsService.notifyEstimateItemUpdate();
  }

  onRowUpdating(e) {
    if (e.newData.count !== undefined || e.newData.length !== undefined) {
      this.estimateTakeoffFacade.updateLineItemsQuantities([
        {
          itemId: e.key.id,
          count: e.newData.count,
          length: e.newData.length,
        },
      ]);
    }
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
