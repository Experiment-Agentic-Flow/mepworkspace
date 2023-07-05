import {
  Component,
  EventEmitter,
  OnInit,
  Output,
  ViewChild,
  OnDestroy,
} from '@angular/core';
import {
  MEPGridComponent,
  MEPGridOptions,
  createExtensionMethods,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemGridConfig } from './configuration/takeoff-item-grid-config';
import { TakeoffItemGridColumnDefinition } from './configuration/takeoff-item-grid-column-definition';
import { TranslocoService } from '@ngneat/transloco';
import { QuantityTakeoffItem, QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { defaultCreateToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { FilterOptions, QuantityTakeoffFacade, QuantityTakeoffManagerFacade, QuantityTakeoffService, RequestOptions } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import cloneDeep from 'lodash/cloneDeep';
import { QuantityTakeoffGridExtensionMethods } from './configuration/quantity-takeoff-grid-extension-methods';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import * as $ from 'jquery';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-takeoff-item-grid',
  templateUrl: './takeoff-item-grid.component.html',
  styleUrls: ['./takeoff-item-grid.component.scss'],
})
export class TakeoffItemGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;

  gridOptions: MEPGridOptions;
  itemTypes: { id: string; name: QuantityTakeoffItemType }[];
  selectedRow: QuantityTakeoffItem;
  private unsubscribe$ = new Subject();
  private isColumnFilterActive = false;
  filter: FilterOptions;
  takeoffItems: DataSource;
  isRowDataValid = true;

  @Output() addTakeoff = new EventEmitter();
  constructor(
    private gridConfig: TakeoffItemGridConfig,
    private takeoffItemGridColumnDefinition: TakeoffItemGridColumnDefinition,
    private translocoService: TranslocoService,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private quantityTakeoffService: QuantityTakeoffService,
    private stateService: StateService,
    private quantityTakeoffFacade: QuantityTakeoffFacade
  ) {
    this.itemTypes = this.quantityTakeoffService.getItemTypes();
  }

  ngOnInit(): void {
    this.stateService.selectedEstimateId$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((selectedEstimateId) => selectedEstimateId != null)
      )
      .subscribe((selectedEstimateId) => {
        this.filter = {
          estimateId: selectedEstimateId,
        };
        const requestOptions: RequestOptions = {
          filterOptions: this.filter,
        };
        //takeoff manager items fetch call
        this.takeoffItems = this.quantityTakeoffService.getDataSourceConfiguration(this.takeoffItems, requestOptions);
        //grid options set up
        this.setUpGridOptions();
      });

    this.quantityTakeoffFacade.quantityTakeoffCommitted$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.takeoffItems.reload().then((done) => {
        this.setUpColumnsByRowsItemType();
      });
    });

    this.quantityTakeoffManagerFacade.isTakeoffManagerLoaded$
      .pipe(
        filter((loaded) => loaded),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        //once the takeoff manager items fetch call completes, populate the columns dynamically based on data and enable filter o the grid
        this.setUpColumnsByRowsItemType();
        //on grid setup, all collumns are not available so do this after populating columns
        this.mepGrid.dxGrid?._setOption('filterRow.visible', true);
      });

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

    window.onresize = () => this.addNoDataText({ component: this.mepGrid.dxGrid.instance });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  loadCellLookupData = (cell) => {
    switch (cell.column.dataField) {
      case this.takeoffItemGridColumnDefinition.itemType.dataField:
        return { itemTypes: this.itemTypes, isRowDataValid: this.isRowDataValid };
    }
  };

  readOnlyCellLookupData = (cell) => {
    let fieldName = cell.column.name;
    let itemType = cell.row.data.itemType;
    let isReadOnlyCell = false;

    let validatedResult = this.validateIsReadOnlyField(fieldName, itemType);

    if (!validatedResult) {
      isReadOnlyCell = true;
    }
    return {
      isReadOnly: isReadOnlyCell,
    };
  };

  setUpGridOptions() {
    this.gridOptions = this.gridConfig.options;
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.disabled = false;
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.remoteOperations = true;
    this.gridOptions.dataSource = this.takeoffItems;
    this.gridOptions.trimValues = true;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.selection.mode = 'single';
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.stateStoring.type = 'localStorage';
    this.gridOptions.stateStoring.enabled = true;
    this.gridOptions.toolbarOptions.showColumnPicker = true;
    this.gridOptions.extensionMethods = createExtensionMethods(<QuantityTakeoffGridExtensionMethods>{
      loadCellLookupData: this.loadCellLookupData,
      readOnlyCellLookupData: this.readOnlyCellLookupData,
    });
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCreateToolbarItem,
        text: this.translocoService.translate('quantityTakeoffFeature.addTakeoff.addTakeoffButtonText'),
        itemClicked: (_) => this.addTakeoff.emit(),
      },
    ];
    this.gridOptions.onSelectionChanged = (e) => this.onGridRowSelectionChange(e);
    this.gridOptions.onContentReady = this.onContentReady;
    this.gridOptions.onOptionChanged = this.onOptionChanged;
    this.gridOptions.onRowValidating = (e) => this.onRowValidating(e);
  }

  onRowValidating(e) {
    this.isRowDataValid = e.isValid;
  }

  validateIsReadOnlyField(fieldName, itemType) {
    if (fieldName !== 'itemDescription' && fieldName !== 'itemType') {
      let appropriateTakeoffQuantities = this.gridConfig.getValues(itemType);
      let isExists;
      if (appropriateTakeoffQuantities) {
        isExists = appropriateTakeoffQuantities.find((tq) => tq === fieldName);
      }
      return isExists;
    }
  }

  onGridRowSelectionChange(e) {
    this.quantityTakeoffManagerFacade.rowSelected(e.selectedRowsData);
  }

  updateTakeoffItemOnItemTypeChange(itemType: QuantityTakeoffItemType) {
    if (this.selectedRow && this.takeoffItems) {
      let takeoffItemsList: QuantityTakeoffItem[] = cloneDeep(this.takeoffItems.items());
      let index = takeoffItemsList.findIndex((item) => item.id === this.selectedRow.id);
      takeoffItemsList[index].itemType = itemType;
      this.gridOptions.dataSource = takeoffItemsList;

      let dataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: [...takeoffItemsList],
        }),
        pageSize: 500,
      });
      dataSource.load();
      this.takeoffItems = dataSource;

      this.setUpColumnsByRowsItemType();
      //clear takeoff manager item type selection state after updating the grid
      this.quantityTakeoffManagerFacade.clearItemTypeSelection();
    }
  }

  setUpColumnsByRowsItemType() {
    //set up the grid's visible columns based on the data
    //after grid initialization, update directly on grid on item type change or on new item addition
    let columnsToShow = this.loadColumnsByRowsItemType(this.takeoffItems?.items());
    if (this.mepGrid?.dxGrid) {
      const allColumns = this.gridOptions.columns.map((col) => col.name) as string[];
      allColumns.forEach((columnName) => {
        if (columnName !== 'itemDescription' && columnName !== 'itemType') {
          this.mepGrid.dxGrid.instance.columnOption(columnName, 'visible', columnsToShow.indexOf(columnName) > -1);
          let column = this.gridOptions.columns?.find(column => column.name === columnName);
          if(column){
            column.visible = columnsToShow.indexOf(columnName) > -1;
          }
        }
      });
    }
    //before grid initialization, update the grid option
    else {
      this.gridOptions.columns?.map((column) => {
        let columnName = column?.name;
        if (columnName !== 'itemDescription' && columnName !== 'itemType' && columnsToShow) {
          column.visible = columnsToShow.indexOf(columnName) > -1;
        }
      });
    }
  }

  /**
   * load columns based on the rows item type
   * @param rows
   * @returns
   */
  private loadColumnsByRowsItemType(rows: QuantityTakeoffItem[]) {
    //Remove the below filter line once all the item types implementations are done.
    if (rows) {
      rows = rows.filter(
        (row) => row.itemType === QuantityTakeoffItemType.pipeFitting || row.itemType === QuantityTakeoffItemType.window
      );

      const uniqueItemTypes = [...new Set(rows.map((row) => row.itemType))];
      let tempCol = [];
      uniqueItemTypes.forEach((itemType) => {
        let columnNames = this.gridConfig.getValues(itemType);
        tempCol.push(...columnNames);
      });

      let result = this.removeDuplicateColumns(tempCol);
      return result;
    }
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

  private onContentReady = (event) => {
    this.addNoDataText(event);
  };

  private onOptionChanged = (event) => {
    if (event.fullName.match(/columns\[\d+].filterValue/)) {
      this.isColumnFilterActive = event.value !== null;
    }
  };

  private addNoDataText(event: any) {
    const noDataSpan = $(event.component.element()).find('.dx-datagrid-nodata');
    if (noDataSpan.length > 0) {
      const replaceNoDataSpan = document.createElement('span');
      replaceNoDataSpan.id = 'noDataSpan';

      if (this.isColumnFilterActive) {
        replaceNoDataSpan.append(
          `${this.translocoService.translate('quantityTakeoffFeature.takeoffManager.noDataClearFiltersText')}`
        );
      }
      setTimeout(() => noDataSpan.html(replaceNoDataSpan), 100);
    }
  }
}
