import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { createExtensionMethods, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { filter, map, switchMap, take, takeWhile } from 'rxjs/operators';
import DataSource from 'devextreme/data/data_source';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../../application-services/state.service';
import { TakeoffAuditTrailGridConfigFactory } from './configuration/takeoff-audit-trail-grid-config-factory';
import {
  defaultDeleteToolbarItem,
  MEPToolbarItem,
  defaultCustomButtonToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';

import * as $ from 'jquery';
import { ToastService } from '@hcworkspace/utils-common';
import { BehaviorSubject, combineLatest } from 'rxjs';
import {
  CatalogTranslated,
  EstimateLineItem,
  ItemMeasureType,
  OriginTranslated,
  WbsNode,
  WorkBreakdownTree,
} from '@hcworkspace/data-models/estimate-models';
import { TakeoffAuditTrailGridColumnDefinition } from './configuration/takeoff-audit-trail-grid-column-definition';
import { TakeoffAuditTrailGridUkConfig } from './configuration/takeoff-audit-trail-grid-uk.config';
import { TakeoffAuditTrailGridSwissConfig } from './configuration/takeoff-audit-trail-grid-swiss.config';
import { TakeoffAuditTrailGridNaElectricalConfig } from './configuration/takeoff-audit-trail-grid-na-electrical.config';
import { TakeoffAuditTrailGridNaMechanicalConfig } from './configuration/takeoff-audit-trail-grid-na-mechanical.config';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { cloneDeep } from 'lodash';

@Component({
  selector: 'mep-takeoff-audit-trail-grid',
  templateUrl: './takeoff-audit-trail-grid.component.html',
  styleUrls: ['./takeoff-audit-trail-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  //imported all configs as providers in order to create a new instance of each of them so the grid options (and columns)
  //will get updated when the component is initialized
  providers: [
    TakeoffAuditTrailGridConfigFactory,
    TakeoffAuditTrailGridNaMechanicalConfig,
    TakeoffAuditTrailGridNaElectricalConfig,
    TakeoffAuditTrailGridSwissConfig,
    TakeoffAuditTrailGridUkConfig,
    TakeoffAuditTrailGridColumnDefinition,
  ],
})
export class TakeoffAuditTrailGridComponent implements OnInit, OnDestroy, AfterViewInit {
  isAlive = true;
  gridOptions: MEPGridOptions;

  private selectedRows = new BehaviorSubject<EstimateLineItem[]>([]);
  sourceFilterValues: CatalogTranslated[] = [];
  originValues: OriginTranslated[] = [];

  wbsTreeActiveNodesDictionary: { [key: string]: WbsNode[] } = {};
  estimateWbsTrees: WorkBreakdownTree[] = [];

  isDuplicateRowAuditTrail: boolean;
  isLineItemAttachmentsEnabled: boolean;
  isLineItemReplaceEnabled: boolean;
  isLengthCountAssembliesEnabled: boolean;

  @Input() dataSource: DataSource;
  @Input() hasGraphicalTakeoff: boolean;
  @Input() gridStoreKey = 'audit-trail-grid';

  @Output() removeRow = new EventEmitter<any>();
  @Output() duplicateSelectedRowClicked = new EventEmitter<EstimateLineItem>();
  @Output() showAttachments = new EventEmitter<any>();
  @Output() replaceSelectedRowClicked = new EventEmitter<EstimateLineItem>();

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  constructor(
    private stateService: StateService,
    private gridConfigFactory: TakeoffAuditTrailGridConfigFactory,
    private translocoService: TranslocoService,
    private toastService: ToastService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private auditTrailGridColumnDefinition: TakeoffAuditTrailGridColumnDefinition
  ) {
    this.stateService.contentViewType$.pipe(takeWhile(() => this.isAlive)).subscribe((viewType) => {
      this.gridOptions = this.gridConfigFactory.getGridOptions(viewType);
      this.sourceFilterValues = this.gridConfigFactory.getSourceFilterValues(viewType);
      this.originValues = this.gridConfigFactory.getOriginValues();
      this.createGridOptions();
    });

    window.onresize = () => {
      this.addNoDataText({
        component: this.mepGrid.dxGrid.instance,
      });
    };
  }

  private createGridOptions() {
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = true;
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.allowColumnReordering = true;
    this.gridOptions.selection.showRowSelector = true;

    this.gridOptions.onContentReady = (event) => {
      this.addNoDataText(event);
    };

    this.gridOptions.filterRow = {
      visible: true,
      resetOperationText: this.translocoService.translate('estimateTakeoff.grid.options.reset'),
      operationDescriptions: {
        between: this.translocoService.translate('estimateTakeoff.grid.options.between'),
        contains: this.translocoService.translate('estimateTakeoff.grid.options.contains'),
        endsWith: this.translocoService.translate('estimateTakeoff.grid.options.endsWith'),
        equal: this.translocoService.translate('estimateTakeoff.grid.options.equals'),
        greaterThan: this.translocoService.translate('estimateTakeoff.grid.options.greaterThan'),
        greaterThanOrEqual: this.translocoService.translate('estimateTakeoff.grid.options.greaterThanOrEqual'),
        lessThan: this.translocoService.translate('estimateTakeoff.grid.options.lessThan'),
        lessThanOrEqual: this.translocoService.translate('estimateTakeoff.grid.options.lessThanOrEqual'),
        notContains: this.translocoService.translate('estimateTakeoff.grid.options.notContains'),
        notEqual: this.translocoService.translate('estimateTakeoff.grid.options.notEquals'),
        startsWith: this.translocoService.translate('estimateTakeoff.grid.options.startsWith'),
      },
      showAllText: '(' + this.translocoService.translate('allText') + ')',
    };

    this.gridOptions.extensionMethods = createExtensionMethods({
      loadCellLookupData: this.loadCellLookupData,
    });
    this.gridOptions.onEditorPreparing = (event) => this.onEditorPreparing(event);
    this.gridOptions.onOptionChanged = (event) => this.onOptionChanged(event);
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
    this.gridOptions.onRowRemoved = (event) => this.onRowRemoved(event);

    this.gridOptions.columns.find((col) => col.dataField === 'catalog').lookup = {
      dataSource: (options) => {
        return {
          store: this.sourceFilterValues,
          filter: options.data ? ['Catalog', '=', options.data.Catalog] : null,
        };
      },
      valueExpr: 'key',
      displayExpr: 'translation',
    };

    this.gridOptions.columns.find((col) => col.dataField === 'origin').lookup = {
      dataSource: (options) => {
        return {
          store: this.originValues,
          filter: options.data ? ['Origin', '=', options.data.Origin] : null,
        };
      },
      valueExpr: 'key',
      displayExpr: 'translation',
    };

    this.gridOptions.onToolbarPreparing = (e) => (e.toolbarOptions.elementAttr = { id: 'auditTrailGridToolbar' });
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.showColumnPicker = true;
  }

  private prepareGridToolBar() {
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCustomButtonToolbarItem,
        id: 'attachments',
        disableItem$: this.selectedRows.asObservable().pipe(map((rows) => !(rows?.length > 0))),
        tooltipText$: this.selectedRows
          .asObservable()
          .pipe(
            map((rows) =>
              rows?.length > 0
                ? this.translocoService.translate('estimateTakeoff.attachmentsButtonTooltip')
                : this.translocoService.translate('estimateTakeoff.disabledAttachmentsButtonTooltip')
            )
          ),
        itemClicked: (action: MEPToolbarItem) => {
          this.openAttachmentsPanel();
        },
        visible: this.isLineItemAttachmentsEnabled,
        templateCssClass: 't-input-icon ticons ticons-attach_file action-icon'
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'replace',
        disableItem$: this.selectedRows.asObservable().pipe(map((rows) => !(rows.length > 0) || rows[0].isAssembly)),
        tooltipText$: this.selectedRows
          .asObservable()
          .pipe(
            map((rows) =>
              rows.length > 0
                ? rows[0].isAssembly
                  ? this.translocoService.translate('estimateTakeoff.disabledReplaceAssemblyTooltip')
                  : this.translocoService.translate('estimateTakeoff.enabledReplaceButtonTooltip')
                : this.translocoService.translate('estimateTakeoff.disabledReplaceButtonTooltip')
            )
          ),
        itemClicked: (action: MEPToolbarItem) => {
          this.replaceSelectedRow();
        },
        visible: this.isLineItemReplaceEnabled,
        imageSrc: 'assets/estimation/images/icon-replace.svg'
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'duplicate',
        disableItem$: this.selectedRows.asObservable().pipe(map((rows) => rows.length !== 1)),
        tooltipText$: this.selectedRows
          .asObservable()
          .pipe(
            map((rows) =>
              rows.length > 0
                ? this.translocoService.translate('estimateTakeoff.duplicateButtonTooltip')
                : this.translocoService.translate('estimateTakeoff.DisabledDuplicateButtonTooltip')
            )
          ),
        itemClicked: (action: MEPToolbarItem) => {
          this.duplicateSelectedRow();
        },
        visible: this.isDuplicateRowAuditTrail,
        templateCssClass: 't-input-icon ticons ticons-content_copy action-icon'
      },
      {
        ...defaultDeleteToolbarItem,
        disableItem$: this.selectedRows.asObservable().pipe(map((rows) => !(rows.length > 0))),
        tooltipText$: this.selectedRows
          .asObservable()
          .pipe(
            map((rows) =>
              rows.length > 0
                ? this.translocoService.translate('estimateTakeoff.deleteButtonTooltip')
                : this.translocoService.translate('estimateTakeoff.selectItemToDeleteAuditTrailButtonTooltip')
            )
          ),
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteSelectedRow();
        },
      },
    ];
  }

  ngOnInit() {
    this.gridOptions.dataSource = this.dataSource;

    combineLatest([this.stateService.customerWbsNodes$, this.stateService.estimateWbsTrees$])
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(([customerWbsNodes, estimateTrees]) => {
        estimateTrees.forEach((tree) => {
          const categoryNodes = customerWbsNodes.filter((node) => node.treeId === tree.id);
          this.wbsTreeActiveNodesDictionary[tree.name] = categoryNodes;
        });
      });

    this.stateService.estimateWbsTrees$
      .pipe(
        switchMap((estimateWbsTreeList) => {
          const estimateTrees: WorkBreakdownTree[] = cloneDeep(estimateWbsTreeList);
          return this.stateService.getWorkBreakdownTreeIdColors(estimateTrees.map((tree) => tree.id)).pipe(
            map((data) => {
              estimateTrees.forEach((wbsTree) => {
                wbsTree.color = data.find((item) => item.treeId === wbsTree.id)?.color;
              });
              return estimateTrees;
            })
          );
        }),
        take(1)
      )
      .subscribe((estimateTrees) => {
        this.estimateWbsTrees = estimateTrees;
      });

    this.stateService.isDuplicateRowAuditTrailEnabled$.pipe(take(1)).subscribe((enabled) => {
      this.isDuplicateRowAuditTrail = enabled;
    });
    this.stateService.featureLineItemAttachments$.pipe(take(1)).subscribe((enabled) => {
      this.isLineItemAttachmentsEnabled = enabled;
    });
    this.stateService.featureReplaceLineItem$.pipe(take(1)).subscribe((enabled) => {
      this.isLineItemReplaceEnabled = enabled;
    });
    this.stateService.userId$
      .pipe(
        take(1),
        map((userId) => `${this.gridStoreKey}-user-state-${userId}`)
      )
      .subscribe((gridStorageKey) => (this.gridOptions.stateStoring.storageKey = gridStorageKey));
    this.prepareGridToolBar();

    this.stateService.isLengthCountAssembliesEnabled$.pipe(take(1)).subscribe((isLengthCountAssembliesEnabled) => {
      this.isLengthCountAssembliesEnabled = isLengthCountAssembliesEnabled;
    });
  }

  private addNoDataText(event: any) {
    const noDataSpan = $(event.component.element()).find('.dx-datagrid-nodata');

    if (noDataSpan.length > 0) {
      const replaceNoDataSpan = document.createElement('span');
      replaceNoDataSpan.id = 'noDataSpan';
      replaceNoDataSpan.append(`${this.translocoService.translate('estimateTakeoff.grid.noDataText')}`);

      setTimeout(() => {
        noDataSpan.html(replaceNoDataSpan);
      }, 100);
    }
  }

  ngAfterViewInit() {
    this.estimateTakeoffFacade.isAuditTrailLoaded$
      .pipe(
        filter((loaded) => !loaded),
        takeWhile(() => this.isAlive)
      )
      .subscribe(() => {
        this.refreshGrid();
      });

    this.stateService.featureLineItemAttachments$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((featureLineItemAttachments) => {
        if (!featureLineItemAttachments) {
          this.mepGrid?.dxGrid?.instance.columnOption('attachments', 'visible', false);
        }
      });

    this.stateService.isLengthCountAssembliesEnabled$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((isLengthCountAssembliesEnabled) => {
        if (isLengthCountAssembliesEnabled) {
          // this.mepGrid?.dxGrid?.instance.columnOption('quantityCountLength', 'alignment', 'center');
          // this.mepGrid?.dxGrid?.instance.columnOption('quantityCountLength', 'showInColumnChooser', true);

          this.mepGrid?.dxGrid?.instance.columnOption('quantity', 'visible', false);
          this.mepGrid?.dxGrid?.instance.columnOption('quantity', 'showInColumnChooser', false);
        } else {
          this.mepGrid?.dxGrid?.instance.columnOption('quantityCountLength', 'visible', false);
          this.mepGrid?.dxGrid?.instance.columnOption('quantityCountLength', 'showInColumnChooser', false);

          this.mepGrid?.dxGrid?.instance.columnOption('quantity', 'visible', true);
          this.mepGrid?.dxGrid?.instance.columnOption('quantity', 'showInColumnChooser', true);
        }
      });
  }

  onOptionChanged(e) {
    if (e.fullName.indexOf('filterValue') !== -1) {
      const dataGrid = e.component;
      const selectedKeys = dataGrid.getSelectedRowKeys();
      dataGrid.deselectRows(selectedKeys);
    }
  }

  onSelectionChanged(e) {
    this.selectedRows.next(e.selectedRowsData || []);
  }

  deleteSelectedRow() {
    const dxGridInstance = this.mepGrid.dxGrid.instance;
    const selectedRowIndex = dxGridInstance.getRowIndexByKey(this.selectedRows.value[0].id);

    //Let Graphical takeoff handle deleting the row
    if (this.hasGraphicalTakeoff) {
      const selectedRowsData = dxGridInstance.getSelectedRowsData();
      this.removeRow.emit(selectedRowsData[0]);
      // added deselect to resolve a possible broken state if the audit fails to delete with only one item
      dxGridInstance.deselectAll();
    } else {
      dxGridInstance.deleteRow(selectedRowIndex);
    }
  }

  duplicateSelectedRow() {
    this.duplicateSelectedRowClicked.emit(this.selectedRows.value[0]);
  }

  replaceSelectedRow() {
    this.replaceSelectedRowClicked.emit(this.selectedRows.value[0]);
  }

  openAttachmentsPanel() {
    const dxGridInstance = this.mepGrid.dxGrid.instance;
    const selectedRowsData = dxGridInstance.getSelectedRowsData();

    this.showAttachments.emit(selectedRowsData[0]);
  }

  onEditorPreparing(e) {
    if (e.dataField === 'discountMultiplier' && e.row?.data.unitPrice === 0) {
      e.component.cancelEditData();
    }

    if (e.dataField === 'quantity' && !!e.row?.data.annotationGroupId) {
      e.component.cancelEditData();
    }

    const isCountColumn = (e.name === 'count' && e.row?.data.measureType === ItemMeasureType.Length);
    const isLengthColumn = (e.name === 'length' && e.row?.data.measureType === ItemMeasureType.Count);

    if (e.dataField === 'quantity' && this.isLengthCountAssembliesEnabled && (isLengthColumn || isCountColumn)) {
      e.component.cancelEditData();
    }
  }

  onRowRemoved(e) {
    const itemDescription = e.data.itemDescription;

    if (!this.hasGraphicalTakeoff) {
      this.toastService.createToast(
        this.translocoService.translate('estimateTakeoff.deleteItem.successDelete', { itemDescription }),
        'success'
      );
    }
  }

  ngOnDestroy() {
    this.isAlive = false;
  }

  loadCellLookupData = (cell: { column: { dataField: string } }) => {
    const treeName = this.getWbsTreeNameFromDatafield(cell.column.dataField);
    const activeCategoryNodes: WbsNode[] = this.wbsTreeActiveNodesDictionary[treeName] ?? [];
    const categoryColor = this.estimateWbsTrees.find((tree) => tree.name === treeName)?.color;
    const wbsColumn = this.auditTrailGridColumnDefinition.workBreakdownExtendedColumns.find(
      (col) => col.dataField === cell.column.dataField
    );

    switch (cell.column.dataField) {
      case wbsColumn.dataField:
        return {
          wbsNodes: activeCategoryNodes,
          color: categoryColor,
        };
    }
  };

  clearRowSelection() {
    this.mepGrid.dxGrid?.instance.deselectAll();
  }

  refreshGrid() {
    this.mepGrid.dxGrid?.instance.refresh();
  }

  getWbsTreeNameFromDatafield(dataField: string) {
    if (dataField === 'workBreakdown1') {
      return 'Work Breakdown';
    } else {
      const fieldName = dataField.charAt(0).toUpperCase() + dataField.slice(1);
      return fieldName;
    }
  }
}
