import { Component, EventEmitter, OnInit, Output, OnDestroy, AfterViewInit, Input, ViewChild } from '@angular/core';
import {
  MEPGridComponent,
  MEPGridOptions,
  createExtensionMethods,
  createGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemGridConfig } from '../configuration/takeoff-item-grid-config';
import { TakeoffItemGridColumnDefinition } from '../configuration/takeoff-item-grid-column-definition';
import { ItemType, QuantityTakeoffItem, QuantityValue } from '@hcworkspace/livecount/quantity-takeoff/model';
import {
  QuantityTakeoffManagerFacade,
  QuantityTakeoffService,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { BehaviorSubject, Subject } from 'rxjs';
import { QuantityTakeoffGridExtensionMethods } from '../configuration/quantity-takeoff-grid-extension-methods';
import DataSource from 'devextreme/data/data_source';
import { CellClickEvent } from 'devextreme/ui/data_grid';
import { ItemTypesQuantitiesMapping } from '../../../assets/default-data/item-types-quantities-mapping';
import ArrayStore from 'devextreme/data/array_store';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../../../application-services/state.service';

@Component({
  selector: 'mep-quantity-takeoff-element-grid',
  templateUrl: './quantity-takeoff-element-grid.component.html',
  styleUrls: ['./quantity-takeoff-element-grid.component.scss'],
})
export class TakeoffElementGridComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild(MEPGridComponent, { static: true }) elementGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;
  itemTypes: ItemType[];
  isGridLoaded: boolean = false;
  selectedRow: QuantityTakeoffItem;
  rowSelector: string = 'rowSelector';
  private _quantityElementsData: any[];
  private _gridState: any;

  private unsubscribe$ = new Subject<void>();
  private selectedRows = new BehaviorSubject<QuantityTakeoffItem[]>([]);

  @Input() id: any;
  @Input() set gridState(state: any) {
    this._gridState = state;
    this.elementGrid.dxGrid?.instance.state(state);
    this.elementGrid.dxGrid?.instance.refresh();
    state.columns.forEach((col) => {
      this.elementGrid.dxGrid?.instance.columnOption(col.dataField, "width", col.visibleWidth);
    });
  }
  @Input() set quantityElementsList(value: any[]) {
    this._quantityElementsData = value;
    if (this.elementGrid.dxGrid && this.elementGrid.dxGrid.dataSource instanceof DataSource) {
      this.elementGrid.dxGrid.dataSource = this.buildStore();
    }
  }

  @Output() selectedTakeoffId: EventEmitter<string> = new EventEmitter();

  constructor(
    private gridConfig: TakeoffItemGridConfig,
    private takeoffItemGridColumnDefinition: TakeoffItemGridColumnDefinition,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private quantityTakeoffService: QuantityTakeoffService,
    private itemTypesQuantitiesMapping: ItemTypesQuantitiesMapping,
    private stateService: StateService,
    private translocoService: TranslocoService
  ) {
    this.itemTypes = this.quantityTakeoffService.getItemTypes();
  }

  ngOnInit(): void {
    this.setUpGridOptions();
  }

  ngAfterViewInit(): void {
    this.elementGrid.dxGrid?.instance.state(this._gridState);
    this.elementGrid.dxGrid?.instance.refresh();
    this.elementGrid.dxGrid?.instance.columnOption(this.rowSelector, 'fixed', true);
    this._gridState.columns.forEach((col) => {
      this.elementGrid.dxGrid?.instance.columnOption(col.dataField, "width", col.visibleWidth);
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
  
  setUpGridOptions() {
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
    this.gridOptions.paging.pageSize = 50;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.disabled = false;
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.remoteOperations = false;
    this.gridOptions.dataSource = this.buildStore();
    this.gridOptions.trimValues = true;
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.extensionMethods = createExtensionMethods(<QuantityTakeoffGridExtensionMethods>{
      loadCellLookupData: this.loadCellLookupData,
      takeoffQuantityCellLookupData: this.takeoffQuantityCellLookupData,
      highlightText: () => false,
      customCellDisplayValue: this.getCustomCellDisplayValue,
    });
    this.gridOptions.onSelectionChanged = (e) => this.onSelectionChanged(e);
  }

  getCustomCellDisplayValue = (cell) => {
    switch (cell.column.dataField) {
      case this.takeoffItemGridColumnDefinition.itemType.dataField:
        if (!cell.value || typeof cell.value !== 'string') return '';
        return this.translocoService.translate(`quantityTakeoffFeature.itemTypes.${cell.value}`);
      case this.takeoffItemGridColumnDefinition.documentName.dataField:
        const documentNames: { id: string; name: string }[] = this.stateService.getAllDocumentNames();
        return documentNames.find((details) => details.id === cell.data.instanceId)?.name;
    }
    return cell.value;
  };

  private buildStore() {
    return new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: this._quantityElementsData,
      }),
    });
  }

  loadCellLookupData = (cell) => {
    switch (cell.column.dataField) {
      case this.takeoffItemGridColumnDefinition.itemType.dataField:
        return this.itemTypes;
    }
  };

  takeoffQuantityCellLookupData = (cell) => {
    let fieldName = cell.column.name;
    let isReadOnlyCell = false;
    let showAnnotation = false;

    if (fieldName !== 'itemDescription' && fieldName !== 'itemType') {
      [isReadOnlyCell, showAnnotation] = this.getTakeoffQuantityInfo(cell);
    }

    return {
      isReadOnly: isReadOnlyCell,
      showAnnotationIcon: showAnnotation,
    };
  };

  getTakeoffQuantityInfo(cell) {
    let isReadOnlyCell = false;
    let showAnnotation = false;
    let itemType = cell.row.data.itemType;
    const columnName = cell.column.name;

    const takeoffQuantity: QuantityValue = cell.data[columnName];
    showAnnotation = takeoffQuantity && !!takeoffQuantity.annotationId;

    let isExists = this.itemTypesQuantitiesMapping[itemType]?.includes(columnName);
    isReadOnlyCell = !isExists || (isExists && showAnnotation);

    return [isReadOnlyCell, showAnnotation];
  }

  onSelectionChanged(e) {
    this.quantityTakeoffManagerFacade.rowSelected(e.selectedRowsData);
    this.selectedRows.next(e.selectedRowsData || []);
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
