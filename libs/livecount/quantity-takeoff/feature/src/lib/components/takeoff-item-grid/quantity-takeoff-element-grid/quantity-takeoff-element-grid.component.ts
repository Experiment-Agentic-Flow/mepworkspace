import { Component, EventEmitter, OnInit, Output, OnDestroy, AfterViewInit, Input, ViewChild, OnChanges, SimpleChanges } from '@angular/core';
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
import { QuantityTakeoffGridExtensionMethods } from '../configuration/quantity-takeoff-grid-extension-methods';
import { CellClickEvent } from 'devextreme/ui/data_grid';
import { clearSelectedAnnotation } from '../../../constants/constants';

@Component({
  selector: 'mep-quantity-takeoff-element-grid',
  templateUrl: './quantity-takeoff-element-grid.component.html',
  styleUrls: ['./quantity-takeoff-element-grid.component.scss'],
  standalone: false
})
export class TakeoffElementGridComponent implements OnInit, AfterViewInit, OnDestroy, OnChanges {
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
  @Output() isOnlyRemainingElement: EventEmitter<boolean> = new EventEmitter()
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
          this.selectedRow?.parentId !== row.parentId // takeoff element from a different parent is selected
        ) {
          this.doNotTriggerOnSelectionChanged = true;
          this.elementGrid.dxGrid?.instance?.deselectRows([this.selectedRow.id]);
          this.doNotTriggerOnSelectionChanged = false;
        }
        this.selectedRow = row;
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.gridState && !changes.gridState.firstChange) {
      const currentValue = changes.gridState.currentValue;
      const previousValue = changes.gridState.previousValue;
      
      // Only update if we have a value and it's different from previous
      if (currentValue && this.hasGridStateChanged(currentValue, previousValue)) {
        this.setGridState();
      }
    }
  }

  /**
   * Efficiently checks if grid state has changed by comparing key properties
   * Rather than using JSON.stringify which is expensive for large objects
   */
  private hasGridStateChanged(current: any, previous: any): boolean {
    // If either is null/undefined but not both, they're different
    if ((!current && previous) || (current && !previous)) {
      return true;
    }

    // Check column states which are most likely to change
    if (current.columns?.length !== previous.columns?.length) {
      return true;
    }

    // Compare critical column properties only
    if (current.columns) {
      for (let i = 0; i < current.columns.length; i++) {
        const currentCol = current.columns[i];
        const previousCol = previous.columns[i];
        
        if (currentCol.dataField !== previousCol.dataField ||
            currentCol.visibleWidth !== previousCol.visibleWidth ||
            currentCol.width !== previousCol.width ||
            currentCol.visible !== previousCol.visible) {
          return true;
        }
      }
    }
    
    // Check other critical grid state properties
    if (current.filterValue !== previous.filterValue ||
        current.searchText !== previous.searchText) {
      return true;
    }
    
    return false;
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
      pageSize: 50,
      enabled: true,
    };
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.disabled = false;
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.remoteOperations = true;
    this.gridOptions.dataSource = this.buildStore();
    this.gridOptions.editing.trimValues = true;
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.extensionMethods = createExtensionMethods(<QuantityTakeoffGridExtensionMethods>{
      loadCellLookupData: this.gridConfig.loadItemTypeCellLookupData,
      customCellDisplayValue: this.gridConfig.getCustomCellDisplayValue,
    });
    this.gridOptions.onSelectionChanged = (e) => this.onSelectionChanged(e);
    this.gridOptions.onContentReady = (e) => this.onContentReady(e);
    this.gridOptions.onRowUpdated = (e) => this.onRowUpdated(e);
  }

  private onRowUpdated(e): void {
    this.elementUpdated.emit(e.key);
  }

  private buildStore() {
    let dataSource = this.gridConfig.getDataSourceConfiguration(this.selectedEstimateId, this.id);
    return dataSource;
  }

  private onSelectionChanged(e) {
    if (this.doNotTriggerOnSelectionChanged) {
      return;
    }
    if (this.isRowSelected || this.rowDeselected(e)) {
      const selectedData = e.selectedRowsData[0];
      this.quantityTakeoffManagerFacade.rowSelected(selectedData);
      this.selectedRows.next(e.selectedRowsData || []);
      this.selectedRow = selectedData;
      this.isRowSelected = false;
      this.isOnlyRemainingElement.emit(e.component.getDataSource().items().length === 1);
    }
  }

  private rowDeselected(e): boolean {
    return !this.isItemRowSelected && e.currentDeselectedRowKeys.length > 0;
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
}
