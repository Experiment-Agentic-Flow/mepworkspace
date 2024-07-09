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
import { BehaviorSubject, Subject } from 'rxjs';
import { QuantityTakeoffGridExtensionMethods } from '../configuration/quantity-takeoff-grid-extension-methods';
import { CellClickEvent } from 'devextreme/ui/data_grid';

@Component({
  selector: 'mep-quantity-takeoff-element-grid',
  templateUrl: './quantity-takeoff-element-grid.component.html',
  styleUrls: ['./quantity-takeoff-element-grid.component.scss'],
})
export class TakeoffElementGridComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild(MEPGridComponent, { static: true }) elementGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;
  selectedRow: QuantityTakeoffItem;
  rowSelector: string = 'rowSelector';
  private _gridState: any;

  private unsubscribe$ = new Subject<void>();
  private selectedRows = new BehaviorSubject<QuantityTakeoffItem[]>([]);

  @Input() id: any;
  @Input() selectedEstimateId: string;
  parentGridScrollValue: any;
  @Input() set gridState(state: any) {
    this._gridState = state;
    this.setGridState();
  }

  @Input() set scrollLeft(value: number) {
    this.parentGridScrollValue = value;
    this.elementGrid.dxGrid?.instance.getScrollable()?.scrollTo({ left: value });
  }
  @Output() selectedTakeoffId: EventEmitter<string> = new EventEmitter();

  constructor(
    private gridConfig: TakeoffItemGridConfig,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade
  ) {}

  ngOnInit(): void {
    this.setUpGridOptions();
  }

  ngAfterViewInit(): void {
    this.setGridState();
    this.elementGrid.dxGrid?.instance.columnOption(this.rowSelector, 'fixed', true);
    this.elementGrid.dxGrid?.instance.on('cellClick', this.onCellClick);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  private setGridState() {
    this.elementGrid.dxGrid?.instance.state(this._gridState);
    this.elementGrid.dxGrid?.instance.refresh();
    this._gridState?.columns.forEach((col) => {
      this.elementGrid.dxGrid?.instance.columnOption(col.dataField, 'width', col.visibleWidth);
    });
  }

  private setUpGridOptions() {
    const gridColumns = this.gridConfig.getGridColumns();
    this.gridOptions = createGridOptions({
      columns: gridColumns,
    });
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
    this.gridOptions.trimValues = true;
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.extensionMethods = createExtensionMethods(<QuantityTakeoffGridExtensionMethods>{
      loadCellLookupData: this.gridConfig.loadItemTypeCellLookupData,
      takeoffQuantityCellLookupData: this.gridConfig.takeoffQuantityCellLookupData,
      customCellDisplayValue: this.gridConfig.getCustomCellDisplayValue,
    });
    this.gridOptions.onSelectionChanged = (e) => this.onSelectionChanged(e);
    this.gridOptions.onContentReady = (e) => this.onContentReady(e);
  }

  private buildStore() {
    let dataSource = this.gridConfig.getDataSourceConfiguration(this.selectedEstimateId, this.id);
    return dataSource;
  }

  private onSelectionChanged(e) {
    this.quantityTakeoffManagerFacade.rowSelected(e.selectedRowsData);
    this.selectedRows.next(e.selectedRowsData || []);
  }

  private onContentReady(e) {
    this.elementGrid.dxGrid?.instance.getScrollable()?.scrollTo({ left: this.parentGridScrollValue });
  }

  onCellClick = (event: CellClickEvent) => {
    if (event) {
      let data = event.data;
      let column = event.column?.name;

      if (data) {
        let cellData = data[column];
        //emitted empty string in order to deselect the selected annotation on clicking away from the cell
        this.selectedTakeoffId.emit(cellData?.quantityTakeoffId ?? '');
      }
    }
  };
}
