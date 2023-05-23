import { Component, EventEmitter, Input, OnChanges, OnInit, Output, ViewChild, SimpleChanges, AfterViewInit, OnDestroy } from '@angular/core';
import { MEPGridComponent, MEPGridOptions, createExtensionMethods, MEPColumnOptions, } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemGridConfig } from './configuration/takeoff-item-grid-config';
import { TakeoffItemGridColumnDefinition } from './configuration/takeoff-item-grid-column-definition';
import { TranslocoService } from '@ngneat/transloco';
import defaultItemTypes from '../../assets/default-data/item-types.json';
import { QuantityTakeoffItem, QuantityTakeoffItemType } from '@hcworkspace/viconext/qty-takeoff/model';
import { defaultCreateToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import mockTakeoffItems from '../../assets/mock-data/takeoff-items.json';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/viconext/qty-takeoff/data-access';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import cloneDeep from 'lodash/cloneDeep';

@Component({
  selector: 'mep-takeoff-item-grid',
  templateUrl: './takeoff-item-grid.component.html',
  styleUrls: ['./takeoff-item-grid.component.scss'],
})
export class TakeoffItemGridComponent implements OnInit, OnChanges, AfterViewInit, OnDestroy {
  @Input() takeoffItems: QuantityTakeoffItem[] = [];

  @Input('newTakeoffItem') set setTakeoffItem(takeoffItem: QuantityTakeoffItem) {
    if (takeoffItem) {
      this.takeoffItems.push(takeoffItem);
      this.gridOptions.dataSource = this.takeoffItems;
      this.setUpColumnsByRowsItemType();
    }
  }

  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;
  itemTypes: QuantityTakeoffItemType[];
  selectedRow: QuantityTakeoffItem;
  private unsubscribe$ = new Subject();

  @Output() addTakeoff = new EventEmitter();
  constructor(
    private gridConfig: TakeoffItemGridConfig,
    private takeoffItemGridColumnDefinition: TakeoffItemGridColumnDefinition,
    private translocoService: TranslocoService,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade
  ) {
    defaultItemTypes.map(
      (itemType) => (itemType.name = this.translocoService.translate(`qtyTakeoffFeature.itemTypes.${itemType.name}`))
    );

    this.itemTypes = defaultItemTypes;
    this.takeoffItems = [...mockTakeoffItems];
  }

  ngOnInit(): void {
    this.setUpGridOptions();

    this.quantityTakeoffManagerFacade.getUpdatedItemType$.pipe(takeUntil(this.unsubscribe$)).subscribe(itemType =>{
      if(itemType){
        this.updateTakeoffItemOnItemTypeChange(itemType);
      }
    });

    this.quantityTakeoffManagerFacade.selectedRowItem$.pipe(takeUntil(this.unsubscribe$)).subscribe(row =>{
      if(row && row[0]){
        this.selectedRow = row[0];
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {

    const keys = Object.keys(changes);
    if (keys.includes("takeoffItems") && this.gridOptions) {
      this.gridOptions.dataSource = this.takeoffItems;
      this.refreshGrid();
    }
  }

  ngAfterViewInit(){
    this.setUpColumnsByRowsItemType();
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

  setUpGridOptions() {
    this.gridOptions = this.gridConfig.options;
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.hoverStateEnabled = false;
    this.gridOptions.disabled = false;
    this.gridOptions.allowColumnResizing = false;
    this.gridOptions.extensionMethods = createExtensionMethods({
      loadCellLookupData: this.loadCellLookupData,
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

    if (dataField !== 'itemDescription' && dataField !== 'itemType') {
      let allValues = this.getValues(itemType);
      let enable;
      if (allValues) {
        enable = allValues.find(f => f === dataField);
      }

      if (!enable) {
        e.editorOptions.disabled = true;
      }
    }
  }


  onGridRowSelectionChange(e){
    this.quantityTakeoffManagerFacade.rowSelected(e.selectedRowsData);
  }

  updateTakeoffItemOnItemTypeChange(itemType: string) {
      if(this.selectedRow){
        let takeoffItemsList = cloneDeep(this.takeoffItems);
        let index = takeoffItemsList.findIndex(item => item.id === this.selectedRow.id);
        takeoffItemsList[index].itemType = itemType;
        this.gridOptions.dataSource = takeoffItemsList;
        this.takeoffItems = [...takeoffItemsList];
        this.setUpColumnsByRowsItemType();
      }
  }

  setUpColumnsByRowsItemType() {
    if (this.mepGrid?.dxGrid) {
      let columnsToShow = this.loadColumnsByRowsItemType(
        this.takeoffItems
      );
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
  private loadColumnsByRowsItemType(
    rows: QuantityTakeoffItem[]
  ) {
    const uniqueItemTypes = [...new Set(rows.map((row) => row.itemType))] as string[];
    let tempCol = [];
    uniqueItemTypes.forEach((itemType) => {
      tempCol.push(...(this.gridConfig.getValues(itemType)));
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

export enum ItemType {
  manual = "Manual",
  beamProfiled = "Beam Profiled",
  beamRectangular = "Beam Rectangular",
  cableTray = "Cable Tray",
  cableTrayFitting = "Cable Tray Fitting",
  columnProfiled = "Column Profiled",
  columnRectangular = "Column Rectangular",
  curtainWall = "Curtain Wall",
  curtainWallFrame = "Curtain Wall Frame",
  curtainWallPanel = "Curtain Wall Panel",
  door = "Door",
  ductFitting = "Duct Fitting",
  ductRectangular = "Duct Rectangular",
  ductRound = "Duct Round",
  equipment = "Equipment",
  lightFixture = "Light Fixture",
  object = "Object",
  opening = "Opening",
  pipeAndConduit = "Pipe and Conduit",
  pipeFitting = "Pipe Fitting",
  railing = "Railing",
  rebar = "Rebar",
  roof = "Roof",
  room = "Room",
  slab = "Slab",
  stair = "Stair",
  surface = "Surface",
  wall = "Wall",
  window = "Window",
}

export enum ColumnNames {
  count = "count",
  length = "length",
  width = "width",
  height = "height",
  netVolume = "netVolume",
  grossVolume = "grossVolume",
  bottomSurfaceArea = "bottomSurfaceArea",
  topSurfaceArea = "topSurfaceArea",
  endsSurfaceArea = "endsSurfaceArea",
  netReferenceSideSurfaceArea = "netReferenceSideSurfaceArea",
  netOppositeReferenceSideSurfaceArea = "netOppositeReferenceSideSurfaceArea",
  referenceSideOpeningSurface = "referenceSideOpeningSurface",
  oppositeReferenceSideOpeningSurfaceArea = "oppositeReferenceSideOpeningSurfaceArea",
  perimeter = "perimeter",
  edgePerimeter = "edgePerimeter",
  netBottomSurfaceArea = "netBottomSurfaceArea",
  netTopSurfaceArea = "netTopSurfaceArea",
  edgeSurfaceArea = "edgeSurfaceAreaHoleCount",
  holeCount = "holeCount",
  holePerimeter = "holePerimeter",
  holeSurfaceArea = "holeSurfaceArea",
  referenceSideSurfaceArea = "referenceSideSurfaceArea",
  oppositeReferenceSideSurfaceArea = "oppositeReferenceSideSurfaceArea",
  verticalSurfaceArea = "verticalSurfaceArea",
  elementSurface = "elementSurface",
  surfaceArea = "surfaceArea",
  floorSurfaceArea = "floorSurfaceArea",
  treadSurfaceArea = "treadSurfaceArea",
  sideSurfaceArea = "sideSurfaceArea",
  verticalMullions = "verticalMullions",
  horizontalMullions = " horizontalMullions",
}
