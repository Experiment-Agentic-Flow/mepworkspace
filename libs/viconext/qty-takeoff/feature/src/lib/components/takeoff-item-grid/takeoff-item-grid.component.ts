import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  ViewChild,
  SimpleChanges,
  AfterViewInit,
  OnDestroy,
} from '@angular/core';
import {
  MEPGridComponent,
  MEPGridOptions,
  createExtensionMethods,
  MEPColumnOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemGridConfig } from './configuration/takeoff-item-grid-config';
import { TakeoffItemGridColumnDefinition } from './configuration/takeoff-item-grid-column-definition';
import { TranslocoService } from '@ngneat/transloco';
import { QuantityTakeoffItem, QuantityTakeoffItemType } from '@hcworkspace/viconext/qty-takeoff/model';
import { defaultCreateToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/viconext/qty-takeoff/data-access';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import cloneDeep from 'lodash/cloneDeep';
import { QuantityTakeoffGridExtensionMethods } from './configuration/quantity-takeoff-grid-extension-methods';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';

@Component({
  selector: 'mep-takeoff-item-grid',
  templateUrl: './takeoff-item-grid.component.html',
  styleUrls: ['./takeoff-item-grid.component.scss'],
})
export class TakeoffItemGridComponent implements OnInit, OnChanges, AfterViewInit, OnDestroy {
  @Input() takeoffItems: DataSource;

  @Input('newTakeoffItem') set setTakeoffItem(takeoffItem: QuantityTakeoffItem) {
    if (takeoffItem) {
      let dataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: [...this.takeoffItems.items(), takeoffItem],
        }),
      });
      dataSource.load();
      this.takeoffItems = dataSource;

      this.gridOptions.dataSource = this.takeoffItems;
      this.setUpColumnsByRowsItemType();
    }
  }

  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;
  itemTypes: { id: string; name: QuantityTakeoffItemType }[];
  selectedRow: QuantityTakeoffItem;
  private unsubscribe$ = new Subject();

  @Output() addTakeoff = new EventEmitter();
  constructor(
    private gridConfig: TakeoffItemGridConfig,
    private takeoffItemGridColumnDefinition: TakeoffItemGridColumnDefinition,
    private translocoService: TranslocoService,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade
  ) {
    let itemTypeValues = Object.values(QuantityTakeoffItemType) as QuantityTakeoffItemType[];

    this.itemTypes = itemTypeValues
      .filter((value) => Number.isNaN(Number(value)))
      .map((value) => ({
        id: QuantityTakeoffItemType[value],
        name: this.translocoService.translate(`qtyTakeoffFeature.itemTypes.${value}`),
      }));
  }

  ngOnInit(): void {
    this.setUpGridOptions();

    this.quantityTakeoffManagerFacade.getUpdatedItemType$.pipe(takeUntil(this.unsubscribe$)).subscribe((itemType) => {
      if (itemType) {
        this.updateTakeoffItemOnItemTypeChange(itemType);
      }
    });

    this.quantityTakeoffManagerFacade.selectedRowItem$.pipe(takeUntil(this.unsubscribe$)).subscribe((row) => {
      if (row && row[0]) {
        this.selectedRow = row[0];
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    const keys = Object.keys(changes);
    if (keys.includes('takeoffItems') && this.gridOptions) {
      this.gridOptions.dataSource = this.takeoffItems;
      this.refreshGrid();
    }
  }

  ngAfterViewInit() {
    this.quantityTakeoffManagerFacade.isTakeoffManagerLoaded$
      .pipe(
        filter((loaded) => !loaded),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.refreshGrid();
        this.setUpColumnsByRowsItemType();
      });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  loadCellLookupData = (cell) => {
    switch (cell.column.dataField) {
      case this.takeoffItemGridColumnDefinition.itemType.dataField:
        return this.itemTypes;
    }
  };

  readOnlyCellLookupData = (cell) => {
    let dataField = cell.column.dataField;
    let itemType = cell.row.data.itemType;
    let isReadOnlyCell = false;

    let validatedResult = this.validateIsReadOnlyField(dataField, itemType);

    if (!validatedResult) {
      isReadOnlyCell = true;
    }
    return {
      isReadOnly: isReadOnlyCell
    };
  }

  setUpGridOptions() {
    this.gridOptions = this.gridConfig.options;
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.hoverStateEnabled = false;
    this.gridOptions.disabled = false;
    this.gridOptions.allowColumnResizing = false ;
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.remoteOperations = true;
    this.gridOptions.extensionMethods = createExtensionMethods(<QuantityTakeoffGridExtensionMethods>{
      loadCellLookupData: this.loadCellLookupData,
      readOnlyCellLookupData: this.readOnlyCellLookupData,
    });
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCreateToolbarItem,
        text: this.translocoService.translate('qtyTakeoffFeature.addTakeoff.addTakeoffButtonText'),
        itemClicked: (_) => this.addTakeoff.emit(),
      },
    ];
    this.gridOptions.dataSource = this.takeoffItems;
    this.gridOptions.trimValues = true;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.onEditorPreparing = (event) => this.onEditorPreparing(event);
    this.gridOptions.selection.mode = 'single';
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.onSelectionChanged = (e) => this.onGridRowSelectionChange(e);
  }

  refreshGrid() {
    this.mepGrid.dxGrid?.instance?.refresh();
  }
  
  onEditorPreparing(e) {
    let dataField = e.dataField;
    let itemType = e.row?.data.itemType;

    let validatedResult = this.validateIsReadOnlyField(dataField, itemType);
    if (!validatedResult) {
      e.component.cancelEditData();
    }
  }

  validateIsReadOnlyField(dataField, itemType) {
    if (dataField !== 'itemDescription' && dataField !== 'itemType') {
      let appropriateTakeoffQuantities  = this.gridConfig.getValues(itemType);
      let isExists;
      if (appropriateTakeoffQuantities) {
        isExists = appropriateTakeoffQuantities.find(tq => tq === dataField);
      }
      return isExists;
    }
  }

  onGridRowSelectionChange(e){
    this.quantityTakeoffManagerFacade.rowSelected(e.selectedRowsData);
  }

  updateTakeoffItemOnItemTypeChange(itemType: QuantityTakeoffItemType) {
    if (this.selectedRow) {
      let takeoffItemsList: QuantityTakeoffItem[] = cloneDeep(this.takeoffItems.items());
      let index = takeoffItemsList.findIndex((item) => item.id === this.selectedRow.id);
      takeoffItemsList[index].itemType = itemType;
      this.gridOptions.dataSource = takeoffItemsList;

      let dataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: [...takeoffItemsList],
        }),
      });
      dataSource.load();
      this.takeoffItems = dataSource;

      this.setUpColumnsByRowsItemType();
    }
  }

  setUpColumnsByRowsItemType() {
    if (this.mepGrid?.dxGrid) {
      let columnsToShow = this.loadColumnsByRowsItemType(this.mepGrid.dxGrid.instance.getDataSource().items());
      const allColumns = this.gridOptions.columns.map((col) => col.dataField) as string[];
      allColumns.forEach((columnName) => {
        if (columnName !== 'itemDescription' && columnName !== 'itemType') {
          this.mepGrid.dxGrid.instance.columnOption(columnName, 'visible', columnsToShow.indexOf(columnName) > -1);
        }
      });
      this.quantityTakeoffManagerFacade.clearItemTypeSelection();
    }
  }

  /**
   * load columns based on the rows item type
   * @param rows
   * @returns
   */
  private loadColumnsByRowsItemType(rows: QuantityTakeoffItem[]) {
    const uniqueItemTypes = [...new Set(rows.map((row) => row.itemType))];
    let tempCol = [];
    uniqueItemTypes.forEach((itemType) => {
      let columnNames = this.gridConfig.getValues(itemType);
      tempCol.push(...columnNames);
    });

    let result = this.removeDuplicateColumns(tempCol);
    return result;
  }

  private removeDuplicateColumns(tempCol: any[]) {
    let result = [];
    tempCol.forEach((col) => {
      if (!result.includes(col)) {
        result.push(col);
      }
    });
    return result;
  }
}
