import { Component, EventEmitter, OnInit, Output, OnDestroy, AfterViewInit, Input, ViewChild } from '@angular/core';
import {
  MEPGridComponent,
  MEPGridOptions,
  createExtensionMethods,
  createGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemGridConfig } from '../configuration/takeoff-item-grid-config';
import { QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';
import { filter } from 'rxjs/operators';
import { OriginType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { QuantityTakeoffGridExtensionMethods } from '../configuration/quantity-takeoff-grid-extension-methods';
import { CellClickEvent } from 'devextreme/ui/data_grid';
import { clearSelectedAnnotation } from '../../../constants/constants';

@Component({
  selector: 'mep-quantity-takeoff-element-grid',
  templateUrl: './quantity-takeoff-element-grid.component.html',
  styleUrls: ['./quantity-takeoff-element-grid.component.scss'],
  standalone: false,
})
export class TakeoffElementGridComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild(MEPGridComponent, { static: true }) elementGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;
  selectedRow: QuantityTakeoffItem;
  parentGridScrollValue: number;
  private unsubscribe$ = new Subject<void>();
  private selectedRows = new BehaviorSubject<QuantityTakeoffItem[]>([]);

  @Input() id: any;
  @Input() selectedEstimateId: string;
  @Input() gridState: any;
  @Input() set scrollLeft(value: number) {
    this.parentGridScrollValue = value;
    this.elementGrid.dxGrid?.instance.getScrollable()?.scrollTo({ left: value });
  }
  @Output() selectedTakeoffId: EventEmitter<string> = new EventEmitter();
  @Output() elementUpdated: EventEmitter<string> = new EventEmitter();
  @Output() elementGridUpdating: EventEmitter<string> = new EventEmitter();
  @Output() isOnlyRemainingElement: EventEmitter<boolean> = new EventEmitter();
  isRowSelected: boolean;
  isItemRowSelected: boolean;
  doNotTriggerOnSelectionChanged = false;

  constructor(
    private gridConfig: TakeoffItemGridConfig,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade
  ) {}

  ngOnInit(): void {
    this.setUpGridOptions();

    this.quantityTakeoffManagerFacade.selectedRowItem$.pipe(takeUntil(this.unsubscribe$)).subscribe((row) => {
      this.isItemRowSelected = false;
      if (row) {
        if (!row.parentId) {
          this.isItemRowSelected = true;
          this.elementGrid.dxGrid?.instance?.deselectAll();
        } else if (
          row.parentId !== null &&
          this.selectedRow &&
          this.selectedRow?.parentId !== null &&
          this.selectedRow?.parentId !== row.parentId
        ) {
          this.doNotTriggerOnSelectionChanged = true;
          this.elementGrid.dxGrid?.instance?.deselectRows([this.selectedRow.id]);
          this.doNotTriggerOnSelectionChanged = false;
        }
        this.selectedRow = row;
      }
    });

    this.quantityTakeoffManagerFacade.addElementRequest$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((shouldAddElement) => shouldAddElement === true)
      )
      .subscribe(() => {
        if (this.id === this.selectedRow?.id) {
          this.handleAddManualElementToItem();
        }
      });
  }

  ngOnChanges(changes: any) {
    if (
      changes.gridState &&
      changes.gridState.currentValue &&
      !this.isEqual(changes['gridState'].currentValue, changes['gridState'].previousValue)
    ) {
      this.setGridState();
    }
  }

  // Utility function to deep compare objects
  private isEqual(obj1: any, obj2: any): boolean {
    return JSON.stringify(obj1) === JSON.stringify(obj2);
  }

  ngAfterViewInit(): void {
    this.setGridState();
    this.elementGrid.dxGrid?.instance.columnOption(this.gridConfig.rowSelector, 'fixed', true);
    this.elementGrid.dxGrid?.instance.on('cellClick', this.onCellClick);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  private setGridState() {
    this.elementGrid.dxGrid?.instance.state(this.gridState);
    this.gridState?.columns?.forEach((col) => {
      this.elementGrid.dxGrid?.instance.columnOption(
        col.dataField,
        'width',
        col.visibleWidth === 'auto' ? col.width : col.visibleWidth
      );
    });
  }

  private setUpGridOptions() {
    let gridColumns = this.gridConfig.getGridColumns();
    gridColumns = gridColumns.map((col) => ({
      ...col,
      allowFiltering: false,
    }));
    this.gridOptions = createGridOptions({
      columns: gridColumns,
    });
    this.gridOptions.showColumnHeaders = false;
    this.gridOptions.scrolling = {
      showScrollbar: 'onHover',
      rowRenderingMode: 'virtual',
      mode: 'virtual',
    };
    this.gridOptions.masterDetail = {
      enabled: false,
    };
    this.gridOptions.paging = {
      enabled: true,
      pageSize: 50,
    };
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.disabled = false;
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.remoteOperations = {
      filtering: true,
    };
    this.gridOptions.dataSource = this.buildStore();
    this.gridOptions.editing.trimValues = true;
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.extensionMethods = createExtensionMethods(<QuantityTakeoffGridExtensionMethods>{
      loadCellLookupData: this.gridConfig.loadItemTypeCellLookupData,
      getQuantityCellPropertyType: this.gridConfig.getQuantityCellPropertyType,
    });
    this.gridOptions.onSelectionChanged = (e) => this.onSelectionChanged(e);
    this.gridOptions.onContentReady = (e) => this.onContentReady(e);
    this.gridOptions.onRowUpdating = (e) => this.onRowUpdating(e);
    this.gridOptions.onRowUpdated = (e) => this.onRowUpdated(e);
    this.gridOptions.onEditingStart = (e) => this.onEditingStart(e);
    this.gridOptions.onCellPrepared = (e) => this.onCellPrepared(e);
    this.gridOptions.onInitNewRow = (e) => this.onInitNewRow(e);
  }

  private onInitNewRow(e): void {
    const dataSource = e.component.getDataSource();
    const currentElementCount = dataSource?.items().length || 0;
    const elementSequence = currentElementCount + 1;
    const baseDescription = this.selectedRow?.itemDescription || '';

    e.data.itemDescription = `${baseDescription} (${elementSequence})`;
    e.data.itemType = this.selectedRow?.itemType ?? '';
    e.data.origin = OriginType.manual;
    e.data.parentId = this.selectedRow?.id;
    
    // Preserve jobModelId from parent if it originated from a 3D model or has mixed origins
    if (this.selectedRow?.origin === OriginType.model3D || 
        this.selectedRow?.origin === OriginType.varies) {
      e.data.jobModelId = this.selectedRow.jobModelId;
    }
  }

  private onEditingStart(e): void {
    if (!!e.data?.[e.column.name]?.hasAnnotation) {
      e.cancel = true;
    }
  }

  private onCellPrepared(e): void {
    if (e.data?.[e.column.name]?.hasAnnotation) {
      e.cellElement.classList.add('read-only-cell');
    }
  }

  private onRowUpdating(e): void {
    // display loading indicator while the row is being updated
    this.elementGridUpdating.emit(e.key);
  }

  private onRowUpdated(e): void {
    this.elementUpdated.emit(e.key);
  }

  private buildStore() {
    let dataSource = this.gridConfig.getDataSourceConfiguration(this.id);
    return dataSource;
  }

  private onSelectionChanged(e) {
    if (this.doNotTriggerOnSelectionChanged) {
      return;
    }
    if (this.isRowSelected || this.isValidSelectionChangeEvent(e)) {
      const selectedData = e.selectedRowsData[0];
      this.quantityTakeoffManagerFacade.rowSelected(selectedData);
      this.selectedRows.next(e.selectedRowsData || []);
      this.selectedRow = selectedData;
      this.isRowSelected = false;
      this.isOnlyRemainingElement.emit(e.component.getDataSource().items().length === 1);
    }
  }

  private isValidSelectionChangeEvent(e): boolean {
    return (!this.isItemRowSelected && e.currentDeselectedRowKeys.length > 0) || e.selectedRowsData.length > 0;
  }

  private onContentReady(e) {
    this.elementGrid.dxGrid?.instance.getScrollable()?.scrollTo({ left: this.parentGridScrollValue });
  }

  onCellClick = (event: CellClickEvent) => {
    if (event) {
      let data = event.data;
      let column = event.column?.name;
      this.isRowSelected = column === this.gridConfig.rowSelector;
      if (data) {
        let cellData = data[column];
        //emitted 'clearSelectedAnnotation' string in order to deselect the selected annotation on clicking away from the cell
        this.selectedTakeoffId.emit(cellData?.quantityTakeoffId ?? clearSelectedAnnotation);
      }
    }
  };

  private scrollElementGridToTop(): void {
    const scrollable = this.elementGrid?.dxGrid?.instance?.getScrollable();
    scrollable?.scrollTo({ top: 0, left: this.parentGridScrollValue ?? 0 });
  }

  private async handleAddManualElementToItem(): Promise<void> {
    const gridInstance = this.elementGrid?.dxGrid?.instance;
    const dataSource = gridInstance.getDataSource();

    try {
      await dataSource.load();
    } catch (error) {
      console.error('Failed to load element data source before adding row', error);
      return;
    }

    this.scrollElementGridToTop();
    gridInstance.addRow();
  }
}
