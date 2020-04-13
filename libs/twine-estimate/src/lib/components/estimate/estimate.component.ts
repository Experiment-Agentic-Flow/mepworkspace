import { Component, ViewChild, OnInit, OnDestroy } from "@angular/core";
import { AddEstimateItemComponent } from "../add-estimate-item/add-estimate-item.component";
import { ActivatedRoute, Params } from "@angular/router";
import { AppconfigFacade, CosttypesFacade, EstimatesFacade, EstimateItemsFacade, EstimateDto, EstimateItemDto, SystemwbsesFacade, WbsItemsFacade } from "@hcworkspace/twine-persist";
import { takeUntil } from "rxjs/operators";
import { Subject } from "rxjs";
import { EstimateItemVM } from "../../models/viewmodel/estimate-item";
import { FlexGrid, Row, CellEditEndingEventArgs, CellRangeEventArgs } from "@grapecity/wijmo.grid";
import { Menu } from "@grapecity/wijmo.input";
import { TwineContextMenu, ContextMenuCommand } from "./view/TwineContextMenu";
import { ViewState } from "./view/ViewState";
import { FlexGridUpdatableWrapper } from "./view/FlexGridUpdatableWrapper";
import { EstimateItemsExecuter, EstimateItemsCommandNames } from "./services/EstimateItemsCommandExecuter";
import { EstimateItem, EstimateCostType, EstimateView, Views, AddEstimateTakeOffItem, EstimateWbsType, EstimateWbsItem } from "../../models/estimate-model";
import { BsComponentModalComponent, CommandRouter, CommandInfo } from "@hcworkspace/twine-libraries";
import { InsertColumnComponent } from "./insert-column/insert-column.component";

// = Old TWINE's PageComponent
@Component({
  selector: 'twine-estimate',
  templateUrl: './estimate.component.html',
  styleUrls: ['./estimate.component.css']
})
export class EstimateComponent implements OnInit, OnDestroy {
  estimate: EstimateDto;
  private unsubscribe = new Subject<void>();
  estimateviews: EstimateView[] = [
    new EstimateView(Views.TakeOffView, 'Takeoff View'),
    new EstimateView(Views.AllDetailsView, 'All Details View')
  ];
  selectedEstimateView: Views;
  takeoffItems: EstimateItemDto[];
  takeoffLoading = false;
  commandExecuter: EstimateItemsExecuter;
  menuItems: Array<ContextMenuCommand> = [];

  @ViewChild('flex', { static: false }) flexGrid: FlexGrid;
  @ViewChild('estimateAddItemPopup', { static: false }) estimateAddItemPopup: BsComponentModalComponent;
  @ViewChild('estimateAddItem', { static: false }) estimateAddItem: AddEstimateItemComponent;
  @ViewChild('insertColumnModal', { static: false }) insertColumnModal: BsComponentModalComponent;
  @ViewChild('insertColumn', { static: false }) insertColumn: InsertColumnComponent;
  @ViewChild('ctxMenu', { static: false }) ctxMenu: Menu;


  constructor(private route: ActivatedRoute,
    private appconfigFacade: AppconfigFacade,
    private costtypefacade: CosttypesFacade,
    public _viewState: ViewState,
    private _commandRouter: CommandRouter,
    private _commandInfo: CommandInfo,
    private readonly estimatesFacade: EstimatesFacade,
    private readonly estimateItemsFacade: EstimateItemsFacade,
    private readonly systemWbsFacade: SystemwbsesFacade,
    private readonly wbsItemsFacade: WbsItemsFacade) {
    this._viewState.init();
    this.menu = new TwineContextMenu(this._commandRouter, this._commandInfo);
    this.commandExecuter = new EstimateItemsExecuter(this._viewState);
    this._viewState.showInsertColumnModal = this.showInsertColumnModal.bind(this);
  }

  ngOnInit() {
    this.estimatesFacade.seletedEstimate$.pipe(takeUntil(this.unsubscribe)).subscribe(estimate => {
      if (estimate) {
        this.estimate = estimate;
      }
    });

    this.estimateItemsFacade.selectedEstimateItems$.pipe(takeUntil(this.unsubscribe)).subscribe(result => {
      this._viewState.estimates = [];
      this.takeoffLoading = false;
      if (result) {
        this.takeoffItems = result.auditList;
        if (this.takeoffItems) {
          this._viewState.estimates = this.takeoffItems.map(item => EstimateItem.fromTakeOffVM(EstimateItemVM.fromDto(item)));
          // Add blank rows if less
          const diff = EstimateComponent.maxBlankRows - this.takeoffItems.length;
          if (diff > 0) {
            const blanks: EstimateItem[] = [];
            for (let i = 0; i < diff; i++) {
              const ei = new EstimateItem();
              // Blanks have empty id
              ei.id = "";
              blanks.push(ei);
            }
            this._viewState.addData(blanks);
          }
        }
      }
    })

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
        let estimateId = params['estimateId'];
        this.estimatesFacade.selectEstimate(estimateId);
        this.estimateItemsFacade.selectEstimateItems(estimateId);
      });

    this.costtypefacade.allCosttypes$.pipe(takeUntil(this.unsubscribe)).subscribe(allCostTypes => {
      this._viewState.costTypes = allCostTypes.map(costType => EstimateCostType.fromDto(costType));
    });

    this.systemWbsFacade.allSystemWbses$.pipe(takeUntil(this.unsubscribe)).subscribe(allSystemWbses => {
      this._viewState.wbsTypes = allSystemWbses.map(wt => new EstimateWbsType(wt));
    });

    this.wbsItemsFacade.allWbsItems$.pipe(takeUntil(this.unsubscribe)).subscribe(allWbsItems => {
      this._viewState.wbsItems = allWbsItems.map(w => new EstimateWbsItem(w));
    });

    this.costtypefacade.loadAllCostTypes();
    this.systemWbsFacade.loadAllSystemWbses('all');
    this.wbsItemsFacade.loadAll();
    this.appconfigFacade.setNavMenuExpand(false);
    this.selectedEstimateView = Views.TakeOffView;
    this._viewState.refreshDetailsByView();
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
    this.estimatesFacade.clearEstimatesState();
    this.estimateItemsFacade.clearEstimateItemsState();
    this.costtypefacade.clearCostType();
    this.systemWbsFacade.clearSelectedWbsTypes();
  }

  ngAfterViewInit(): void {
    this._commandInfo.createEntries();
    this.menu.createItems();
    this.menu.filter = this._viewState.columnFilter.bind(this._viewState);
    if (this._commandRouter) {
      this._commandRouter.addCommandExecuter(this.commandExecuter);
    }
    setTimeout(() => {
      this.menuItems = this.getMenuItems();
    }, 1);
  }

  menu: TwineContextMenu;

  getMenuItems(): Array<ContextMenuCommand> {
    return this.menu.items.filter(it => {
      if (this.selectedEstimateView === Views.TakeOffView) {
        return (it.name !== EstimateItemsCommandNames.SortColumnAZ && it.name !== EstimateItemsCommandNames.SortColumnZA)
      }
      return true;
    });
  }

  changeView(value) {
    this.selectedEstimateView = value;
    this._viewState.refreshDetailsByView(this.selectedEstimateView);
    this.menuItems = this.getMenuItems();
  }

  menuInit(sender: Menu) {
    this.menu.initialize(sender);
  }

  menuItemClicked(sender: Menu) {
    this.menu.itemClicked(sender);
  }

  onMouseEnterColumnHeader(fieldName: string) {
    this._viewState.estimateColumns.forEach(column => {
      column.hovering = (column.binding === fieldName);
    })
  }

  onMouseLeaveColumnHeader(fieldName: string) {
    const col = this._viewState.estimateColumns.mustFind(c => c.binding === fieldName);
    col.hovering = false;
  }

  isHovering(fieldName: string): boolean {
    const col = this._viewState.estimateColumns.mustFind(c => c.binding === fieldName);
    return col.hovering;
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
    this._viewState.estimateColumns[index].allowSorting = (!this._viewState.estimateColumns[index].disabledColumn && this.selectedEstimateView != Views.TakeOffView);
  }

  _gridWrapper: FlexGridUpdatableWrapper;

  showEstimateAddItemPopup() {
    if (this.estimateAddItemPopup) {
      //Dont remove commented below. Need for future use.
      this.estimateAddItem.initialize();
      this.estimateAddItemPopup.show();
    }
  }

  itemsSourceChangedHandler() { 
    if (this.flexGrid) {
      this.flexGrid.rows.forEach(row => {
        const ei = row.dataItem as EstimateItem;
        if (ei.id === "") {
          row.isReadOnly = true;
        }
      });
    }
  }

  initializeGrid(flex: FlexGrid) {
    this.flexGrid.columnFooters.rows.push(new Row(new EstimateItem()));

    this._gridWrapper = new FlexGridUpdatableWrapper(flex);

    this._viewState.initialize(this._gridWrapper);

    this.menu.setupGrid(this._gridWrapper);

    flex.cellEditEnded.addHandler((s: FlexGrid, e: CellEditEndingEventArgs) => {
      let estimateItem = e.panel.grid.rows[e.row].dataItem as EstimateItem;
      this.estimateItemsFacade.addEstimateItem(estimateItem.toTakeOffVM(this.estimate.id).toDto());
    });

    flex.draggedColumn.addHandler((s: FlexGrid, e: CellRangeEventArgs) => {
      this._viewState.draggedColumn();
    })

    flex.sortedColumn.addHandler((s: FlexGrid, e: CellRangeEventArgs) => {
      this._viewState.onSortedColumn(e);
    })
  }

  unhideColumn(colIndex: number, type: string = 'left') {
    this._viewState.unhideColumn(colIndex, type);
  }

  hideEstimateAddItemPopup(event: any, type: string) {
    if (type === 'ok') {
      let items: AddEstimateTakeOffItem[] = event as AddEstimateTakeOffItem[];

      if (items && items.length > 0) {
        let gridData = items.map(item => {
          return item.toEstimateItem(this._viewState.costTypes);
        });

        this._viewState.addData(gridData);

        gridData.forEach(item => {
          this.estimateItemsFacade.addEstimateItem(item.toTakeOffVM(this.estimate.id).toDto());
        })
      }
    }

    if (this.estimateAddItemPopup) {
      this.estimateAddItemPopup.hide();
      //Dont remove commented below. Need for future use.
      //this.estimateAddItem.clear();
    }
  }

  showInsertColumnModal(){
    this.insertColumn.init();
    this.insertColumnModal.show();
  }

  get insertColumnModalStyle():{[key: string]: string}{
    let style = {'width': '374px', 'left': 'calc(50% - 187px)'};

    // if(this.flexGrid && this.flexGrid.hostElement){
    //   let element = this.flexGrid.hostElement;
    //   style['height'] = Math.round(element.clientHeight) + 'px';
    //   style['top'] = Math.round(element.getBoundingClientRect().top) + 'px';
    // }

    return style;
  }

  private static maxBlankRows: number = 100;
}
