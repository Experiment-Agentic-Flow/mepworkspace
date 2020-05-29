import { Component, ViewChild, OnInit, OnDestroy, Output, ElementRef, ChangeDetectorRef, HostBinding, EventEmitter } from "@angular/core";
import { AddEstimateItemComponent } from "../add-estimate-item/add-estimate-item.component";
import { ActivatedRoute, Params } from "@angular/router";
import { AppconfigFacade, CosttypesFacade, EstimatesFacade, EstiateItemDeleteRequest, /*EstimateDto, */SystemwbsesFacade, WbsItemsFacade, CostTypeDto } from "@hcworkspace/twine-persist";
import { MEPAuditViewEstimateItemDto as TakeoffServiceEstimateItemDto } from "@hcworkspace/twine-persist";
import { takeUntil, filter } from "rxjs/operators";
import { Subject, forkJoin } from "rxjs";
//import { EstimateItemVM } from "../../models/viewmodel/estimate-item";
import { FlexGrid, Row, GroupRow, CellRangeEventArgs, SelectionMode, KeyAction } from "@grapecity/wijmo.grid";
import { Menu } from "@grapecity/wijmo.input";
import { Key } from '@grapecity/wijmo';
import { TwineContextMenu, ContextMenuCommand } from "./view/TwineContextMenu";
//import { ViewState } from "./view/ViewState";
import { ViewRow } from "./spreadsheet/view/ViewRow";
import { ColumnInfo } from "./spreadsheet/field/ColumnInfo";

//import { FlexGridUpdatableWrapper } from "./view/FlexGridUpdatableWrapper";

import { EstimateItemsExecuter, EstimateItemsCommandNames } from "./services/EstimateItemsCommandExecuter";
import { /* EstimateItem, */ /*EstimateCostType,*/ EstimateView, /* Views, */AddEstimateTakeOffItem, /*EstimateWbsType,*/ /*EstimateWbsItem */ } from "../../models/estimate-model";
import { TakeoffServiceEstimateItem } from "../../models/viewmodel/takeoffservice-estimateitem";
import { 
  BsComponentModalComponent, CommandRouter, CommandInfo, MoreKeys, SidePanelComponent, FilterChipConfig, 
  SnackbarService, SnackbarEntryActionType, SnackbarEntryMessageType, BsConfirmModalComponent, ConfirmModalData
} from "@hcworkspace/twine-libraries";
import { InsertColumnComponent } from "./insert-column/insert-column.component";

import { EstimateItem } from "./spreadsheet/data/EstimateItem";
import { Estimate } from "./spreadsheet/data/Estimate";
import { EstimateLoader } from "./spreadsheet/services/EstimateLoader";
import { ViewState } from "./spreadsheet/view/ViewState";

import { EstimateDataSource } from "./spreadsheet/data/EstimateDataSource";
import { FlexGridUpdatableWrapper } from "./spreadsheet/view/FlexGridUpdatableWrapper";
import { DataType } from "./spreadsheet/field/DataType";
//import { EstimateItemColumn } from "../../models/estimate-model";
import { ViewInfoType, ViewInfoKeys, ViewInfo, ViewSortInfo, ViewOperationData } from './spreadsheet/view/ViewInfo';
import { ViewInfoLoader } from "./spreadsheet/services/ViewInfoLoader";
import { Transition } from "./view/transition";
import { SpreadsheetClipboard } from "./spreadsheet-clipboard";
import { TranslocoService } from "@ngneat/transloco";
import { EstimateFieldsLoader } from './spreadsheet/data/EstimateFieldsLoader';

import { StopWatch } from './spreadsheet/view/StopWatch';
import { EstimateService } from '@hcworkspace/twine-persist';
import { EstimateItemService } from '@hcworkspace/twine-persist';
import { CosttypeService } from '@hcworkspace/twine-persist';
import { WbsTypeService } from '@hcworkspace/twine-persist';
import { WbsService } from '@hcworkspace/twine-persist';
import { WbsDto } from '@hcworkspace/twine-persist';
import { WbsTypeDto } from '@hcworkspace/twine-persist';
import { DevConfig } from './spreadsheet/util/dev-config';
import * as $ from 'jquery';
import { EditingViewSortInfo } from "./group-sort/group-sort-model";

import { ViewPopupComponent } from '../view-popup/view-popup.component';
import { ViewRec } from "./spreadsheet/view/ViewRec";

// = Old TWINE's PageComponent
@Component({
  selector: 'twine-estimate',
  templateUrl: './estimate.component.html',
  styleUrls: ['./estimate.component.css']
})
export class EstimateComponent implements OnInit, OnDestroy {

  public estimate: Estimate;
  private unsubscribe = new Subject<void>();
  public transition: Transition;

  views: ViewInfo[] = [];
  selectedEstimateView: string;
  //takeoffItems: EstimateItemDto[];
  takeoffLoading = false;
  commandExecuter: EstimateItemsExecuter;
  menuItems: Array<ContextMenuCommand> = [];
  showAddItemScreen: boolean;
  isSidePanel: boolean = false;
  chipItems: EditingViewSortInfo[] = [];

  isChipRow: boolean = false;
  readonly sortChipConfig = new FilterChipConfig();
  viewSortInfo: ViewSortInfo[] = [];
  sortChipDelete: EditingViewSortInfo;

  @ViewChild('flex', { static: false }) flexGrid: FlexGrid;
  @ViewChild('estimateAddItemPopup', { static: false }) estimateAddItemPopup: BsComponentModalComponent;
  @ViewChild('estimateAddItem', { static: false }) estimateAddItem: AddEstimateItemComponent;
  @ViewChild('insertColumnModal', { static: false }) insertColumnModal: BsComponentModalComponent;
  @ViewChild('insertColumn', { static: false }) insertColumn: InsertColumnComponent;
  @ViewChild('ctxMenu', { static: false }) ctxMenu: Menu;
  @ViewChild('sidePanel', { static: false }) sidePanel: SidePanelComponent;
  @ViewChild('viewModal', { static: false }) viewModal: BsComponentModalComponent;
  @ViewChild('viewPopup', { static: false }) viewPopup: ViewPopupComponent;
  @ViewChild('estimateGrid', { static: false }) estimateGrid: ElementRef;
  @ViewChild('chipListRow', { static: false }) chipListRow: ElementRef;
  @ViewChild('confirmModal', { static: true }) confirmModal: BsConfirmModalComponent;

  constructor(private route: ActivatedRoute,
    private appconfigFacade: AppconfigFacade,
    //public _viewState: ViewState,
    public viewStatePreMep: ViewState,
    public viewInfoLoader: ViewInfoLoader,
    public estimateLoader: EstimateLoader,
    private _commandRouter: CommandRouter, private translation: TranslocoService,
    private _commandInfo: CommandInfo,
    private readonly snackbarService: SnackbarService,
    private readonly estimatesService: EstimateService,
    private readonly estimateItemsService: EstimateItemService,
    private readonly costTypeService: CosttypeService,
    private readonly systemWbsService: WbsTypeService,
    private readonly wbsItemsService: WbsService,
    public readonly devConfig: DevConfig,
    private changeDetectionRef: ChangeDetectorRef
  ) {

    //this.viewState.initialize(this.flexGrid)
    this.menu = new TwineContextMenu(this._commandRouter, this._commandInfo);
    this.commandExecuter = new EstimateItemsExecuter(this.viewStatePreMep);
    this.viewStatePreMep.showInsertColumnModal = this.showInsertColumnModal.bind(this);

    this.transition = new Transition(this.viewStatePreMep, this.estimateLoader, this.estimateItemsService, this.translation, this.viewInfoLoader);

    //this.transition = new Transition(this.viewStatePreMep, this.estimateLoader, this.translation, this.viewInfoLoader)

    //this.initialize()
    this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      //MEPTW-1781 -added to refresh the grid whenever the language gets changed
      // getEstimateData below is overkill and causing problems
      this.transition.setupFieldInfos(this.estimate);//this.getEstimateData();
      this.initialize();
      this.initializeMenuItems();
    });

    this.translation.events$
      .pipe(filter(e => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        EstimateFieldsLoader.translation = this.translation;
        // getEstimateData below is overkill and causing problems
        this.transition.setupFieldInfos(this.estimate);//this.getEstimateData();
        this.initialize();
        this.initializeMenuItems();
      });
  }

  get selectionMode(): SelectionMode {
    return SelectionMode.MultiRange;
  }

  get keyActionTab(): KeyAction {
    return KeyAction.MoveAcross;
  }

  initialize() {
    //added below line since the method gets called in two more places and records get inserted which leads to multiple entries of same record.
    this.views = this.viewInfoLoader.getViewInfoList();

    // Double check defaultViewId
    this.selectedEstimateView = this.viewInfoLoader.getDefaultViewId();
    const found = this.views.firstOrDefault(vi => vi.id === this.selectedEstimateView);
    if (!found) {
      this.selectedEstimateView = ViewInfoKeys.Takeoff;
      this.viewInfoLoader.setDefaultViewId(this.selectedEstimateView);
    }

    // simulate user change of the view
    //MEPTW-1823 Commented the below lines- the grid is getting loaded with no records before reloading the grid header on Language change
    // if (this.selectedEstimateView)
    //   this.changeView(this.selectedEstimateView);
  }

  ngOnInit() {
    //removed the below call and added in a new function since the same code is called to refresh the grid on chenging language
    this.getEstimateData();
    this.appconfigFacade.setNavMenuExpand(false);
  }

  getEstimateData() {
    this.route.params
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((params: Params) => {
        this.takeoffLoading = true;
        this.viewStatePreMep.clearGridRows();

        let estimateId = params['estimateId'];
        const watch = new StopWatch();
        watch.begin('EC.ngOnInit');

        // Somehow, combineLatest doesn't work for facades corresponding to below services, hence using forkJoin w/ services
        forkJoin([
          this.costTypeService.getAllCostTypes(), this.systemWbsService.get<WbsTypeDto[]>(), this.wbsItemsService.get<WbsDto[]>(),
          this.estimatesService.getById(estimateId), this.estimateItemsService.getById(estimateId)
        ])
          .pipe(takeUntil(this.unsubscribe))
          .subscribe(([ct, wt, wi, es, ei]) => {
            // W/o valid check on ei, UT will give length of undefined in afterAll, which is very hard to track down!
            StopWatch.log(`Recv est: ${es.name}, ${ei && ei.auditList ? ei.auditList.length : 0} items`);
            this.takeoffLoading = false;

            this.transition.setCostTypes(ct);
            this.transition.setWbsTypes(wt);
            this.transition.setWbsItems(wi);

            this.estimate = new Estimate(es.id, es.name);
            this.transition.estimate = this.estimate;

            this.estimateItemsLoaded(ei);

            //MEPTW-1823 Added the below lines- the grid is getting loaded with no records before reloading the grid header on Language change.
            //So loading the grid after fetching data.
            if (this.selectedEstimateView)
              this.changeView(this.selectedEstimateView);

            watch.end();
          });
      });
  }

  private estimateItemsLoaded(result: any) {
    if (result) {
      let takeoffServiceEstimateItemDtos: TakeoffServiceEstimateItemDto[] = result.auditList;
      if (takeoffServiceEstimateItemDtos) {

        let numInvalidItems = 0;
        let estimateItems: EstimateItem[] = [];

        takeoffServiceEstimateItemDtos.forEach(dto => {
          let estimateItem = TakeoffServiceEstimateItem.getEstimateItem(dto);
          if (estimateItem.invalidItem)
            ++numInvalidItems;
          else
            estimateItems.push(estimateItem);
        });

        if (numInvalidItems)
          alert("This estimate is invalid because it contains items from an earlier format.  The format has changed!  You should probably delete this estimate and create it again.  Sorry!");

        this.transition.setEstimateItems(estimateItems);
      }
    }
  }

  //the below set of lines are called in two places, so created a method instead of repeating the code.
  initializeMenuItems() {
    this._commandInfo.createEntries();
    this.menu = new TwineContextMenu(this._commandRouter, this._commandInfo);
    this.menuItems = [];
    this.menu.createItems();
    //this.menu.filter = this.viewStatePreMep.columnFilter.bind(this.viewStatePreMep);
    setTimeout(() => {
      this.menuItems = this.getMenuItems();
    }, 1);
  }

  onOpenSidePanel() {
    if (this.sidePanel) {
      this.sidePanel.show();

      setTimeout(() => {
        let element = document.getElementById("addNewSortButton");
        if (element) {
          element.focus()
        }
      }, 0);
    }
  }
  onKeyupOpenSidePanel(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.onOpenSidePanel();
    }
  }
  onCloseSidePanel() {
    this.isSidePanel = false;
  }

  ngAfterViewChecked() {
    this.calculateHeight();
    this.changeDetectionRef.detectChanges();
  }

  calculateHeight() {
    if (!this.estimateGrid) return;
    if (!this.isChipRow) {
      this.estimateGrid.nativeElement.style.height = `calc(100% - 106px)`;
    } else {
      if (this.isChipRow) {
        this.estimateGrid.nativeElement.style.height = `calc(100% - ${this.chipListRow.nativeElement.offsetHeight + 111}px)`;
      }
    }
  }

  /*ngOnInitOld() {
    this.estimatesFacade.seletedEstimate$.pipe(takeUntil(this.unsubscribe)).subscribe(mepEstimateServiceEstimateDto => {
      if (mepEstimateServiceEstimateDto) {
        this.estimate = new Estimate(mepEstimateServiceEstimateDto.id, mepEstimateServiceEstimateDto.name);
        this.transition.estimate = this.estimate;
      }
    });

    this.estimateItemsFacade.selectedEstimateItems$.pipe(takeUntil(this.unsubscribe)).subscribe(result => {
      //this._viewState.estimates = [];
      this.takeoffLoading = false;
      this.eiLoaded(result);
    });


    this.estimatesFacade.error$.pipe(takeUntil(this.unsubscribe)).subscribe(error => {
      if (error) {
        if (error.type === 'select') {
          console.log("Error occured while select estimate", error.message)
        }
      }
    });

    this.estimateItemsFacade.error$.pipe(takeUntil(this.unsubscribe)).subscribe(error => {
      if (error) {
        if (error.type === 'select') {
          this.takeoffLoading = false;
          console.log("Error occured while select estimate items", error.message)
        }
        else if (error.type === 'add') {
          console.log("Error occured while adding estimate item", error.message);
        }
      }
    });

    this.route.params
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((params: Params) => {
        this.takeoffLoading = true;
        this.viewStatePreMep.clearGridRows();
        let estimateId = params['estimateId'];
        this.estimatesFacade.selectEstimate(estimateId);
        this.estimateItemsFacade.selectEstimateItems(estimateId);
      });

    this.costtypefacade.allCosttypes$.pipe(takeUntil(this.unsubscribe)).subscribe(allCostTypes => {
      //this._viewState.costTypes = allCostTypes.map(costType => EstimateCostType.fromDto(costType));

      // TODO: why does this fire when allCostTypes is []?

      if (allCostTypes && allCostTypes.length)
        this.transition.setCostTypes(allCostTypes);

    });

    // this.systemWbsFacade.error$.pipe(takeUntil(this.unsubscribe)).subscribe(error => {
    //   if (error) {
    //     if (error.type) {
    //       console.log("Error occured, systemWbsFacade: " + error.type.toString(), error.message)
    //     }
    //   }
    // });

    //   this.wbsItemsFacade.error$.pipe(takeUntil(this.unsubscribe)).subscribe(error => {
    // if (error) {
    //   if (error.type) {
    //     console.log("Error occured, wbsItemsFacade: " + error.type.toString(), error.message)
    //   }
    // }
    //   });

    this.systemWbsFacade.allSystemWbses$.pipe(takeUntil(this.unsubscribe)).subscribe(allSystemWbses => {
      //this._viewState.wbsTypes = allSystemWbses.map(wt => new EstimateWbsType(wt));

      // TODO: why does this fire when allSystemWbses is []?

      if (allSystemWbses && allSystemWbses.length)
        this.transition.setWbsTypes(allSystemWbses);
    });

    this.wbsItemsFacade.allWbsItems$.pipe(takeUntil(this.unsubscribe)).subscribe(allWbsItems => {
      //this._viewState.wbsItems = allWbsItems.map(w => new EstimateWbsItem(w));

      // TODO: why does this fire when allWbsItems is []?

      if (allWbsItems && allWbsItems.length)
        this.transition.setWbsItems(allWbsItems);
    });

    this.costtypefacade.loadAllCostTypes();
    this.systemWbsFacade.loadAllSystemWbses('all');
    this.wbsItemsFacade.loadAll();
    this.appconfigFacade.setNavMenuExpand(false);
    //this.selectedEstimateView = Views.TakeOffView;
    //this._viewState.refreshDetailsByView();
  }*/

  ngOnDestroy() {
    /*this.estimatesFacade.clearEstimatesState();
    this.estimateItemsFacade.clearEstimateItemsState();
    this.costtypefacade.clearCostType();
    this.systemWbsFacade.clearSystemwbsesState();
    this.systemWbsFacade.clearSelectedWbsTypes();
    this.wbsItemsFacade.clearWbsItemsState();*/
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  ngAfterViewInit(): void {
    if (this._commandRouter) {
      this._commandRouter.addCommandExecuter(this.commandExecuter);
    }
    // commented below lines since they are added on contructors- for translation
    //this._commandInfo.createEntries();
    //this.menu.createItems();
    //this.menu.filter = this.viewStatePreMep.columnFilter.bind(this.viewStatePreMep);
    // setTimeout(() => {
    //   this.menuItems = this.getMenuItems();
    // }, 1);
  }

  menu: TwineContextMenu;

  getMenuItems(): Array<ContextMenuCommand> {
    return this.menu.items.filter(it => {
      /* sorting columns is currently disabled while we work on view-editing stories */
      return (it.name !== EstimateItemsCommandNames.SortColumnAZ && it.name !== EstimateItemsCommandNames.SortColumnZA)
      /*
      if (this.selectedEstimateView === Views.TakeOffView) {
        return (it.name !== EstimateItemsCommandNames.SortColumnAZ && it.name !== EstimateItemsCommandNames.SortColumnZA)
      }
      */
      return true;
    });
  }

  menuInit(sender: Menu) {
    this.menu.initialize(sender);
  }

  menuItemClicked(sender: Menu) {
    this.menu.itemClicked(sender);
  }

  private hoveringColumnFieldName: string;
  onMouseEnterColumnHeader(fieldName: string) {
    this.hoveringColumnFieldName = fieldName;
    // this._viewState.estimateColumns.forEach(column => {
    //   column.hovering = (column.binding === fieldName);
    //})
  }

  onMouseLeaveColumnHeader(fieldName: string) {
    this.hoveringColumnFieldName = undefined;
    // const col = this._viewState.estimateColumns.mustFind(c => c.binding === fieldName);
    // col.hovering = false;
  }

  isHovering(fieldName: string): boolean {
    return fieldName == this.hoveringColumnFieldName;
    // const col = this._viewState.estimateColumns.mustFind(c => c.binding === fieldName);
    // return col.hovering;
  }

  onMoreClicked(event: MouseEvent) {

    this.flexGrid.hostElement.dispatchEvent(
      new MouseEvent('contextmenu', {
        bubbles: true,
        cancelable: false,
        view: window,
        button: 2,
        buttons: 0,
        clientX: event.x,
        clientY: event.y
      })
    );
  }

  onContextMenu(index: number) {
    // sorting on columsn is not allowed at the moment while we work on view UI */
    //this._viewState.estimateColumns[index].allowSorting = false;//(!this._viewState.estimateColumns[index].disabledColumn && this.selectedEstimateView != Views.TakeOffView);
  }

  clickCell(event: MouseEvent, cell: any) {
    if (this.flexGrid.selection.isSingleCell && 
        this.flexGrid.selection.row == cell.row.index &&
        this.flexGrid.selection.col == cell.col.index) {
          //console.log("click", cell.row.index, cell.col.index);
          event.preventDefault();
          event.stopPropagation();
        }
  }

  dblClickCell(event: MouseEvent, cell: any) {
    //console.log("dblclick", cell.row.index, cell.col.index);
    this.flexGrid.startEditing();
  }

  _gridWrapper: FlexGridUpdatableWrapper;

  showEstimateAddItemPopup() {
    if (this.estimateAddItemPopup) {
      //Dont remove commented below. Need for future use.
      //Commented the below line and added next line to prevent add Estimate component from loading before clicking Add estimate button.
      //this.estimateAddItem.initialize();
      this.showAddItemScreen = true;
      this.estimateAddItemPopup.show();
    }
  }

  initializeGrid(flex: FlexGrid) {
    //this.flexGrid.columnFooters.rows.push(new Row(new EstimateItem()));

    this._gridWrapper = new FlexGridUpdatableWrapper(flex, this.viewStatePreMep);

    this.viewStatePreMep.initialize(flex, this._gridWrapper);


    this.menu.setupGrid(this._gridWrapper);
  }


  hideEstimateAddItemPopup(event: any, type: string) {
    if (type === 'ok') {

      let addEstimateTakeOffItems = event as AddEstimateTakeOffItem[];

      this.processAddedEstimateItems(addEstimateTakeOffItems);
    }

    if (this.estimateAddItemPopup) {
      this.estimateAddItemPopup.hide();
      //Dont remove commented below. Need for future use.
      //this.estimateAddItem.clear();
    }
  }

  public processAddedEstimateItems(addEstimateTakeOffItems: AddEstimateTakeOffItem[]) {

    // convert the items to real estimateitems and process that
    let estimateId = this.estimate.id;
    let estimateItems = addEstimateTakeOffItems.map(i => i.toEstimateItem(estimateId));

    // update the order field (this really should be the job of the service with the reult coming back from signalR, but we don't have that yet.)
    estimateItems.forEach(ei => {
      ei.order = this.estimate.getNextEstimateItemOrder();
      ei.completeCostItems();
    });

    if (estimateItems.length) {
      this.transition.addEstimateItems(this.estimate, estimateItems);
    }

    // persist the items after we have added them to the estimate
    estimateItems.forEach(estimateItem => {

      let dto = new TakeoffServiceEstimateItemDto();
      TakeoffServiceEstimateItem.loadFromEstimateItem(dto, estimateItem);
      if (!dto.groupId) {
        dto.groupId = this.estimate.id;
      }
      this.estimateItemsService.add(dto);
    });

  }

  showInsertColumnModal() {
    this.insertColumn.init(this.viewStatePreMep.insertColumnManager);

    this.insertColumnModal.show();
  }

  get insertColumnModalStyle(): { [key: string]: string } {
    let style = { 'width': '374px', 'left': 'calc(50% - 187px)' };

    // if(this.flexGrid && this.flexGrid.hostElement){
    //   let element = this.flexGrid.hostElement;
    //   style['height'] = Math.round(element.clientHeight) + 'px';
    //   style['top'] = Math.round(element.getBoundingClientRect().top) + 'px';
    // }

    return style;
  }

  public get viewHasBeenEdited(): boolean {
    return this.viewStatePreMep.viewHasBeenEdited;
  }

  //   get estimateColumns(): EstimateItemColumn[] {
  //       let columns = this._viewState.estimateColumns;
  //       //console.log('requested estimateColumns, # of columns is:' + (columns ? columns.length.toString() : "undefined"));
  //       return columns;
  //   }

  get gridColumns(): ColumnInfo[] {
    let columns = this.viewStatePreMep.columns;
    //console.log('requested estimateColumns, # of columns is:' + (columns ? columns.length.toString() : "undefined"));
    return columns ? columns : [];
  }

  /*
  private columnToIndex(columnToFind: ColumnInfo): number {
    if (columnToFind) {
      let fieldName = columnToFind.fieldName;
      let columns = this.viewStatePreMep.columns || [];
      for (let ix = 0; ix < columns.length; ++ix)
        if (columns[ix].fieldName == fieldName)
          return ix;
    }

    return -1;
  }
  */

  // trying to move complex logic out of the HTML and put some better error checking in
  public columnToLeftIsHidden(which: number | ColumnInfo): boolean {
    return this.viewStatePreMep.columnToLeftIsHidden(which);
    /*
    let columns = this.viewStatePreMep.columns || [];
    let index = -1;

    if (typeof which == "number")
      index = which;
    else
      index = this.columnToIndex(which as ColumnInfo);

    // to left
    index--;

    if (index < 0 || index >= columns.length)
      return false;

    return columns[index].hidden;
    */
  }

  public columnHeaderBackgroundColor(columnIndex: number): string {
    let c1 = Math.min(this.flexGrid.selection.col, this.flexGrid.selection.col2);
    let c2 = Math.max(this.flexGrid.selection.col, this.flexGrid.selection.col2);
    if (columnIndex >= c1 && columnIndex <= c2)
      return "#DDDDDD";
    
    return "#EEEEEE";
  }

  public rowHeaderBackgroundColor(rowIndex: number): string {
    let r1 = Math.min(this.flexGrid.selection.row, this.flexGrid.selection.row2);
    let r2 = Math.max(this.flexGrid.selection.row, this.flexGrid.selection.row2);
    if (rowIndex >= r1 && rowIndex <= r2)
      return "#DDDDDD";

    return "#EEEEEE";
  }

  public columnIsLastVisible(columnIndex: number) {
    //find the last visible column
    let lastVisible = 0;
    let index = 0;
    this.gridColumns.forEach(column => {
      if (!column.hidden) {
        lastVisible = index;
      }

      ++index;
    });

    if (columnIndex == lastVisible)
      return true;

    return false;
  }

  // trying to move complex logic out of the HTML and put some better error checking in
  public columnToRightIsHidden(which: number | ColumnInfo): boolean {
    return this.viewStatePreMep.columnToRightIsHidden(which);
    /*
    let columns = this.viewStatePreMep.columns || [];
    let index = -1;

    if (typeof which == "number")
      index = which;
    else
      index = this.columnToIndex(which as ColumnInfo);

    // to right
    index++;

    if (index < 0 || index >= columns.length)
      return false;

    return columns[index].hidden;
    */
  }

  public unhideColumnLeft(columnIndex: number): number {
    return this.viewStatePreMep.viewStateColumns.unhideColumnToTheLeft(columnIndex);
  }

  public unhideColumnRight(columnIndex: number): number {
    return this.viewStatePreMep.viewStateColumns.unhideColumnToTheRight(columnIndex);
  }

  public getFormattedGridText(row: { dataItem: object }, column: ColumnInfo) {
    return this.viewStatePreMep.getFormattedGridText(row, column);
    /*
    let text = "";
    try {
      if (row != undefined && column != undefined) {
        if (!(ViewRow.isDummyRow(row) || ViewRow.isEmptyBottomRow(row)))
          text = this.viewStatePreMep.getFormattedGridText(row.dataItem, column.fieldName, column.dataType, column.format);
      }
      else {
        if (row == undefined && column == undefined)
          console.log("getFormattedGridText had undefined row and column");
        else if (row == undefined)
          console.log("getFormattedGridText had undefined row");
        else if (column == undefined)
          console.log("getFormattedGridText had undefined column");
      }
    } catch {
      alert("getFormattedGridText")
    }

    return text;
    */
  }

  public getFormattedGridFooterText(row: { dataItem: object }, column: ColumnInfo) {
    let displayText = "";

    if (column && column.fieldName) {
      if (column.fieldName == this.viewStatePreMep.descriptionOrNameFieldName) {
        let translatedString = this.translation.translate('estimates.views.footerText.totals_for_this_view');
        if (translatedString)
          displayText = translatedString;
      } else if (this.viewStatePreMep.viewRecManager.totalingFieldNames.indexOf(column.fieldName) >= 0) {
        displayText = this.viewStatePreMep.getFormattedGridText(row, column);
      }
    }

    return displayText;
    /*
    if (column) {
      if (column.fieldName == "id")
        return "";
    }

    return this.getFormattedGridText(row, column);
    */
  }


  public getRowHeaderText(row: Row | GroupRow): string {
    return this.viewStatePreMep.getRowHeaderText(row);
    /*
    let text = "";
    if (row && !ViewRow.isDummyRow(row) && !ViewRow.isEmptyBottomRow(row)) {
      if (row instanceof GroupRow)
        text += row.isCollapsed ? "  +    " : "  -    ";
      else
        text += "       ";

      text += (row.index + 1).toString();
    }
    return text;
  */
  }



  public toggleCollapseExpand(row: GroupRow | Row) {

    if (row instanceof GroupRow)
      row.isCollapsed = !row.isCollapsed;

  }

  public filterClicked() {
    this.viewStatePreMep.filterClicked();
  }

  // Key event handler; move it out when the right place is ready
  onKeyUpGrid(event: KeyboardEvent) {
    switch (event.code) {
      case "Delete":
        this.deleteRows();
        break;
      case "KeyC":
        if (event.ctrlKey) {
          console.log("Ctrl-C")
          this.copyRows();
        }
        break;
      case "KeyV":
        if (event.ctrlKey) {
          console.log("Ctrl-V")
          this.pasteRows();
        }
        break;
    }
  }

  onKeyDownGrid(event: KeyboardEvent) {
    switch (event.code) {
      case "ArrowUp":
      case "ArrowDown":
        if (this.flexGrid.activeEditor) {
          this.flexGrid.finishEditing(false);
        }
        break;
      case "Enter":
        if (!this.flexGrid.activeEditor &&
          this.flexGrid.selection.row == this.flexGrid.selection.row2 &&
          this.flexGrid.selection.col == this.flexGrid.selection.col2) {
          event.stopPropagation();
          event.preventDefault();
          this.flexGrid.startEditing();
        }
        break;
      case "Delete":
        this.deleteCells();
        break;
    }
  }

  // Copy/paste rows
  private clipboard = new SpreadsheetClipboard();

  copyRows() {
    if (this.flexGrid) {
      this.clipboard.rememberRowItemIds(this.flexGrid.selectedRanges, this.flexGrid.rows, this.flexGrid.columns.length);
    }
  }

  pasteRows() {
    if (this.flexGrid && this.clipboard.rowItemIds.length) {
      let estimateItems: EstimateItem[] = [];

      this.clipboard.rowItemIds.forEach(id => {
        let item = this.estimate.estimateItems.getById(id);
        if (item) {
          let newItem = new EstimateItem(this.estimate, "");

          newItem.clone(item);
          newItem.id = this.estimate.getNewRecordId();
          newItem.order = this.estimate.getNextEstimateItemOrder();

          estimateItems.push(newItem);

        }
      });

      // add to estimate locally before we send to service
      if (estimateItems.length) {
        this.transition.addEstimateItems(this.estimate, estimateItems, true);
      }

      estimateItems.forEach(estimateItem => {
        // send to service
        let dto = new TakeoffServiceEstimateItemDto();
        TakeoffServiceEstimateItem.loadFromEstimateItem(dto, estimateItem);
        this.estimateItemsService.add(dto);
      });
    }
  }

  onKeyUpCopy(event: KeyboardEvent) {
    if (event.keyCode == Key.Enter || event.keyCode == Key.Space) {
      this.copyRows();
    }
  }

  onKeyUpPaste(event: KeyboardEvent) {
    if (event.keyCode == Key.Enter || event.keyCode == Key.Space) {
      this.pasteRows();
    }
  }

  onCopied() {
    this.copyRows();
  }

  // User must select a dummy row to paste, or FlexGrid may paste to cells
  // Uncomment and finish below to cancel pasting cells
  /*onPasting(event: CellRangeEventArgs): boolean {
    // TODO: Logic here
    return false;
  }*/

  onPasted() {
    this.pasteRows();
  }

  // TODO: Pasting and pasted cell

  // Delete rows
  onKeyUpDelete(event: KeyboardEvent) {
    if (event.keyCode == Key.Enter || event.keyCode == Key.Space) {
      this.deleteRows();
    }
  }

  deleteRows() {
    if (!this.flexGrid) {
      return;
    }

    // make sure only rows are selected
    let allSelectionsAreRows = true;
    this.flexGrid.selectedRanges.forEach(range => {
      console.log("Range: ", range);
      if (range.leftCol != 0 || range.rightCol != this.flexGrid.columns.length - 1) {
        allSelectionsAreRows = false;
      }
    });
    if (!allSelectionsAreRows)
      return;

    // With MultiRange selection mode, some rows may be selected whole (by clicking their row headers) while others may be partial.
    // Deleting partial ones may be trated as deleting their cells to be implemented in future.
    this.clipboard.rememberRowItemIds(this.flexGrid.selectedRanges, this.flexGrid.rows, this.flexGrid.columns.length);

    if (this.clipboard.rowItemIds.length > 0) {
      this.clipboard.rowItemIds.forEach(id => {
        this.estimateItemsService.delete({itemId: id, estimateId: this.estimate.id} as EstiateItemDeleteRequest);
      });

      EstimateDataSource.deleteEstimateItemsByIds(this.estimate, this.clipboard.rowItemIds);
      // Call this after above or refreshing grid upon deleting all rows may leave some there
      this.viewStatePreMep.deleteItemsByIds(this.clipboard.rowItemIds);
    }
  }

  deleteCells() {
    if (!this.flexGrid) {
      return;
    }

    // make sure no rows are selected
    let rowIsSelected = false;
    this.flexGrid.selectedRanges.forEach(range => {
      console.log("DeleteCells: " + this.flexGrid.columns.length, range)
      if (range.leftCol == 0 && range.rightCol == this.flexGrid.columns.length - 1) {
        rowIsSelected = true;
      }
    });
    if (rowIsSelected)
      return;

    this.flexGrid.selectedRanges.forEach(range => {
      let c1 = Math.min(range.col, range.col2);
      let c2 = Math.max(range.col, range.col2);
      let r1 = Math.min(range.row, range.row2);
      let r2 = Math.max(range.row, range.row2);
      let r: number;
      let c: number;

      for (r = r1; r <= r2; r++) {
        for (c = c1; c <= c2; c++) {
          const column = this.viewStatePreMep.columns[c];
          if (column.hidden)
            continue;

          let dataType = column.dataType;
          let value: any;

          if (dataType == DataType.String)
            value = "";
          else if (dataType == DataType.Number)
            value = 0;
          else if (dataType == DataType.Boolean)
            value = false;
          else
            value = undefined, false, true;

          //console.log(r, c, value);
          
          const viewRec = this.flexGrid.rows[r].dataItem as ViewRec;
          let cancel = this.viewStatePreMep.viewStateCellEdit.cellEditEnded(value, viewRec, column);
        }
      }
    });
  }

  /* May not need these two
  onDeletingRow(): boolean {
    this.clipboard.rememberRows(this.flexGrid.selectedRanges, this.flexGrid.rows, this.flexGrid.columns.length);
    return true;
  }

  onDeletedRow(event: CellRangeEventArgs) {
    if (this.clipboard.markAndCount(event.row)) {
      // Delete
      const keys = Object.keys(this.clipboard.itemsToDelete);
      keys.forEach(key => {
        this.estimateItemsFacade.deleteEstimateItem(this.clipboard.itemsToDelete[key][0], this.estimate.id);
      });

      let ids: string[] = [];
      keys.forEach(key => {
        let id = this.clipboard.itemsToDelete[key][0];
        ids.push(id);
      });

      EstimateDataSource.deleteEstimateItemsByIds(this.estimate, ids);
      this.viewStatePreMep.deleteItemsByIds(ids);

      // Reset
      this.clipboard.itemsToDelete = {};
    }
  }*/

  // Views
  // TODO: Factor out as much as possible to minimize component dependency
  private viewToChange: string;

  changeView(value: string) {
    this.viewToChange = value;
    this.doChangeView();
    this.viewToChange = undefined;
  }

  onPromptSave(value: string) {
    this.viewToChange = value;

    const data = new ConfirmModalData();
    data.width = "460px";

    data.title = this.translation.translate('estimates.estimate.saveViewTitle');
    data.paragraphs = [this.translation.translate('estimates.estimate.saveViewPara', {name: this.viewStatePreMep.getViewInfo().name})];
    data.cancelText = this.translation.translate('cancel');
    data.okText = this.translation.translate('ok');
    data.confirmText = '';

    this.confirmModal.init(data);
    this.confirmModal.show();
  }

  private doChangeView() {
    this.selectedEstimateView = this.viewToChange;
    if (this.viewToChange) {
      let view = this.views.firstOrDefault(ev => ev.id == this.viewToChange);
      if (view)
        this.viewStatePreMep.setViewInfoByNameAndType(view.name, view.type as ViewInfoType);

      if (view.type != ViewInfoType.User) {
        //On View changes, the Sort/Group applied should be removed
        this.viewSortInfo = [];
        this.chipItems = [];
      }
    }

    this.menuItems = this.getMenuItems();
  }

  confirmOk() {
    const view = this.viewStatePreMep.getViewInfo();
    if (view.type === ViewInfoType.TrimbleSupplied) {
      this.viewPopup.init(ViewInfoKeys.SaveAs, view, this.views);
      this.viewModal.show();
    } else {
      this.saveView();
      this.doChangeView();
      this.viewToChange = undefined;
    }
  }

  confirmCancel() {
    this.restoreView(this.viewStatePreMep.getViewInfo());
    this.doChangeView();
    this.viewToChange = undefined;
  }

  private restoreView(view: ViewInfo): ViewInfo {
    let index = this.views.indexOf(this.views.mustFind(uv => uv.id === view.id));
    let found = this.viewStatePreMep.restoreView(view);
    this.views[index] = found;
    return found;
  }

  get viewModalStyle(): { [key: string]: string } {
    return { 'width': '464px', 'left': 'calc(50% - 232px)', 'height': '385px', 'top': 'calc(50% - 192px)' };
  }

  // Input of menu cmd results to view-manager, which just add/delete/renames view but doesn't select current view if these ops need to.
  viewMenuResult: ViewOperationData;

  // Handler for view menu cmds
  onViewMenu(op: string) {
    switch (op) {
      case MoreKeys.Duplicate:
      case ViewInfoKeys.SaveAs:
        this.viewPopup.init(op, this.viewStatePreMep.getViewInfo(), this.views);
        this.viewModal.show();
        break;
      case MoreKeys.Delete:
        this.viewPopup.init(op, this.viewStatePreMep.getViewInfo(), this.views);
        this.viewModal.show();
        break;
      case ViewInfoKeys.Rename:
        this.viewPopup.init(op, this.viewStatePreMep.getViewInfo(), this.views);
        this.viewModal.show();
        break;
      case ViewInfoKeys.Save:
        this.saveView();
        break;
      case ViewInfoKeys.Default:
        this.viewInfoLoader.setDefaultViewId(this.viewStatePreMep.getViewInfo().id);
        break;
    }
  }

  private saveView() {
    const view = this.viewStatePreMep.getViewInfo();
    this.viewInfoLoader.updateViewInfo(view);
    view.changedByUser = false;
    this.showSnackbar(this.translation.translate('estimates.snackbar.viewUpdateSuccess'), SnackbarEntryActionType.None);
  }

  closeViewModal(data: ViewOperationData) {
    if (!data) {
      // Cancel
      this.viewModal.hide();
      if (this.viewToChange) {
        this.doChangeView();
        this.viewToChange = undefined;
      }
      return;
    }

    let op = data.operation;
    let view = this.viewStatePreMep.getViewInfo();

    // May use command pattern
    switch (op) {
      case MoreKeys.Delete:
        this.viewInfoLoader.deleteViewInfo(view);
        this.viewMenuResult = data;
        this.showSnackbar(this.translation.translate('estimates.snackbar.viewDeleteSuccess'), SnackbarEntryActionType.None);
        // Just pick Takeoff as next
        // This might cause new current view to be edited
        this.changeView(ViewInfoKeys.Takeoff);
        break;
      case ViewInfoKeys.Rename:
        // Edited view won't have Rename
        this.viewInfoLoader.updateViewInfo(view);
        this.viewMenuResult = data;
        this.showSnackbar(this.translation.translate('estimates.snackbar.viewUpdateSuccess'), SnackbarEntryActionType.None);
        break;
      case MoreKeys.Duplicate:
        this.viewInfoLoader.addViewInfo(data.clone);
        this.viewMenuResult = data;
        this.showSnackbar(this.translation.translate('estimates.snackbar.viewDuplicateSuccess'), SnackbarEntryActionType.None);
        break;
      case ViewInfoKeys.SaveAs:
        // Restore from backup, or changed UV may be saved along.
        data.view = this.restoreView(data.view);

        if (!this.viewInfoLoader.getByNameAndType(data.clone.name, data.clone.type)) {
          // Add cloned
          this.viewInfoLoader.addViewInfo(data.clone);
        } else {
          // Update copied
          this.viewInfoLoader.updateViewInfo(data.clone);
        }

        this.viewMenuResult = data;
        this.showSnackbar(this.translation.translate('estimates.snackbar.viewUpdateSuccess'), SnackbarEntryActionType.None);

        if (!this.viewToChange) {
          this.changeView(data.clone.id);
        } else {
          this.doChangeView();
        }
        
        break;
    }

    this.viewModal.hide();
  }

  // Snackbar stuff
  showSnackbar(message: string, actionType: SnackbarEntryActionType) {
    this.snackbarService.show("hcworkspace-estimates", SnackbarEntryMessageType.Success, message, actionType);
  }

  //Event function get triggers whenever there is any change in Manage Sort/Grouping panel
  updateSortGroupInfo(allViewSortInfo: ViewSortInfo[]) {
    this.viewSortInfo = [...allViewSortInfo];
    this.viewStatePreMep.sorts = this.viewSortInfo;
  }

  displayGroupSortChip(viewSortInfo: EditingViewSortInfo) {
    this.isChipRow = true;
    if (this.chipItems.filter(item => item.name == viewSortInfo.name).length == 0) {
      this.chipItems.push(viewSortInfo)
    }
  }

  onRemoveChip(viewSortInfo: EditingViewSortInfo) {
    this.chipItems.remove(viewSortInfo);
    this.sortChipDelete = viewSortInfo;
    this.viewSortInfo.remove(viewSortInfo.viewSortInfo)
    this.updateSortGroupInfo(this.viewSortInfo);
  }
}
