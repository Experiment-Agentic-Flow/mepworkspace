import {
  Component,
  Input,
  OnDestroy,
  OnInit,
  signal,
  TemplateRef,
  ViewChild,
  ViewContainerRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  MEPGridOptions,
  MEPGridComponent,
  createExtensionMethods,
  MEPGridHelperService,
  MEPColumnOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { cloneDeep } from 'lodash';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { filter, map, Subject, takeUntil } from 'rxjs';
import { TakeoffAuditTrailTypicalDetailGridColumnDefinition } from './configuration/takeoff-audit-trail-typical-detail-grid-column-definition';
import { TakeoffAuditTrailTypicalDetailGridConfig } from './configuration/takeoff-audit-trail-typical-detail-grid.config';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { WbsMetadata, WbsUpdate, WbsUpdateAction } from '@hcworkspace/hcui/wbs/model';
import { WbsCellTemplateExtensions } from '@hcworkspace/hcui/wbs/feature';

@Component({
  selector: 'mep-takeoff-audit-trail-typical-detail-grid',
  templateUrl: './takeoff-audit-trail-typical-detail-grid.component.html',
  styleUrl: './takeoff-audit-trail-typical-detail-grid.component.scss',
  providers: [
    TakeoffAuditTrailTypicalDetailGridColumnDefinition,
    TakeoffAuditTrailTypicalDetailGridConfig,
    EstimateTakeoffFacade,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TakeoffAuditTrailTypicalDetailGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent, { static: true }) typicalDetailGrid: MEPGridComponent;
  @ViewChild('noItemsTemplate') noItemsTemplate: TemplateRef<any>;
  @Input() data;
  @Input() estimateId;
  @Input() typicalHeaderId;

  unsubscribe$ = new Subject<void>();
  gridOptions: MEPGridOptions;
  isDataLoaded = signal(false);
  headerWbsCategoryName = signal<string>(undefined);
  hasItems = false;

  constructor(
    private gridConfig: TakeoffAuditTrailTypicalDetailGridConfig,
    private columnDefinition: TakeoffAuditTrailTypicalDetailGridColumnDefinition,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private mepGridHelperService: MEPGridHelperService,
    private viewContainerRef: ViewContainerRef
  ) {}

  private createGridOptions() {
    const options = this.gridConfig.options;
    this.gridOptions = cloneDeep(options);
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.allowColumnReordering = true;
    this.gridOptions.filterRow.showOperationChooser = true;
    this.gridOptions.repaintChangesOnly = true;
    this.gridOptions.onEditingStart = (e) => this.onEditingStart(e);

    const wbsCellTemplateExtensions: WbsCellTemplateExtensions = {
      isWbsCellReadOnly: (cell) => {
        return !this.headerWbsCategoryName() || this.isCellWbsMatchingTypicalWbs(cell.column.dataField);
      },
      isWbsCellHidden: (cell) => {
        return this.isCellWbsMatchingTypicalWbs(cell.column.dataField);
      },
    };
    const combinedExtensionMethods = {
      ...wbsCellTemplateExtensions,
    } as Partial<MEPExtensionMethods>;

    this.gridOptions.extensionMethods = createExtensionMethods(combinedExtensionMethods);
    this.gridOptions.onContentReady = (e) => this.onContentReady(e);
    this.gridOptions.onRowUpdating = (e) => this.onRowUpdating(e);
  }

  private onRowUpdating(e) {
    var lineItemId = e.key;
    if (Object.keys(e.newData).some((key) => key.toLowerCase().startsWith('workbreakdown'))) {
      var lineWbsChanges = cloneDeep(e.newData);
      var wbsUpdate = this.buildWbsUpdate(e.oldData.estimateId, lineItemId, lineWbsChanges);
      this.estimateTakeoffFacade.updateEstimateLineItemsWbs(wbsUpdate);
    } else if (e.newData.count !== undefined || e.newData.length !== undefined) {
      this.estimateTakeoffFacade.updateLineItemsQuantities([
        {
          itemId: e.key,
          count: e.newData.count,
          length: e.newData.length,
        },
      ]);
    }
  }

  ngOnInit(): void {
    this.createGridOptions();

    this.estimateTakeoffFacade.auditTrailExpandedRowDetails$
      .pipe(
        takeUntil(this.unsubscribe$),
        map((expandedRowDetails) =>
          expandedRowDetails.find((details) => details.parentLineItemId === this.typicalHeaderId)
        ),
        filter((typicalRowDetails) => !this.isDataLoaded() || typicalRowDetails.rowUpdated)
      )
      .subscribe((typicalRowDetails) => {
        if (!typicalRowDetails || typicalRowDetails.rowUpdated) {
          this.estimateTakeoffFacade.getTypicalLineItemsDetails(this.estimateId, this.typicalHeaderId);
          this.isDataLoaded.set(false);
        } else {
          const typicalDefinitionLines = cloneDeep(typicalRowDetails.lineItems);
          typicalDefinitionLines.sort(
            (a, b) => new Date(b.metadata.createdDate).getTime() - new Date(a.metadata.createdDate).getTime()
          );

          this.headerWbsCategoryName.set(typicalRowDetails.selectedWbsCategoryName);
          this.gridOptions.dataSource = typicalDefinitionLines;

          this.hasItems = typicalDefinitionLines.length > 0;
          this.isDataLoaded.set(true);
          this.refreshGrid();
        }
      });
  }

  refreshGrid() {
    this.typicalDetailGrid?.dxGrid?.instance.refresh();
  }

  onEditingStart(e) {
    const isWbsColumn = this.isWbsColumn(e.column);

    if (isWbsColumn && (!this.headerWbsCategoryName() || this.isCellWbsMatchingTypicalWbs(e.column.dataField))) {
      e.cancel = true;
      return;
    }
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

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  private isWbsColumn(column: MEPColumnOptions): boolean {
    return this.columnDefinition.wbsColumns.some((wbsCol) => wbsCol.dataField === column.dataField);
  }

  private isCellWbsMatchingTypicalWbs(dataField: string) {
    return dataField.toLowerCase() === this.headerWbsCategoryName()?.toLocaleLowerCase();
  }

  private buildWbsUpdate(
    estimateId: string,
    lineId: string,
    lineWbsChanges: Record<string, string | null> & { wbsMetadata: WbsMetadata }
  ): WbsUpdate {
    const wbsUpdate: any = {
      estimateId: estimateId,
      lineIds: [lineId],
    };

    const { wbsMetadata, ...workBreakdownFields } = lineWbsChanges;

    for (const [wbsField, wbsTagValue] of Object.entries(workBreakdownFields)) {
      if (wbsTagValue) {
        wbsUpdate[wbsField] = {
          action: WbsUpdateAction.Set,
          value: wbsTagValue,
          metadata: wbsMetadata[wbsField],
        };
      } else {
        wbsUpdate[wbsField] = {
          action: WbsUpdateAction.Clear,
        };
      }
    }
    return wbsUpdate as WbsUpdate;
  }
}
