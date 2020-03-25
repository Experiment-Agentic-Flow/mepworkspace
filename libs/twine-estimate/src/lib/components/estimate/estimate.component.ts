import { Component, ViewChild, OnInit, OnDestroy } from "@angular/core";
import { BsComponentModalComponent } from "libs/twine-libraries/src/lib/common/modals/bs-component-modal.component";
import { AddEstimateItemComponent } from "../add-estimate-item/add-estimate-item.component";
import { EstimateDto } from "apps/twineui/src/app/dto/estimate";
import { ActivatedRoute, Params } from "@angular/router";
import { AppconfigFacade, CosttypesFacade, EstimatesFacade, EstimateItemsFacade } from "@hcworkspace/twine-persist";
import { TakeOffItem } from "../add-estimate-item/add-estimate-item";
import { takeUntil } from "rxjs/operators";
import { Subject } from "rxjs";
import { CostTypeDto } from "apps/twineui/src/app/dto/costtype";
import { CostTypeTemplate, CostTypeTemplates } from "libs/twine-libraries/src/lib/components/cost-types/cost-type-row/cost-type-templates";
import { EstimateItemVM } from "apps/twineui/src/app/viewModel/estimate-item";
import { EstimateItemDto } from "apps/twineui/src/app/dto/estimate-item";
import { FlexGrid, Row, CellEditEndingEventArgs } from "@grapecity/wijmo.grid";
import { Menu } from "@grapecity/wijmo.input";
import { TwineContextMenu, ContextMenuCommand } from "./view/TwineContextMenu";
import { CommandRouter } from "libs/twine-libraries/src/lib/common/ui-commands/services/CommandRouter";
import { ViewState } from "./view/ViewState";
import { CommandInfo } from "libs/twine-libraries/src/lib/common/ui-commands/services/CommandInfo";
import { FlexGridUpdatableWrapper } from "./view/FlexGridUpdatableWrapper";
import { EstimateItemsExecuter, EstimateItemsCommandNames } from "./services/EstimateItemsCommandExecuter";
import * as wijmo from '@grapecity/wijmo';

// = Old TWINE's PageComponent
@Component({
  selector: 'twine-estimate',
  templateUrl: './estimate.component.html',
  styleUrls: ['./estimate.component.css']
})
export class EstimateComponent implements OnInit, OnDestroy {
  estimate: EstimateDto;
  //_itemCount: number = 500;
  data: EstimateItem[] = [];
  private unsubscribe = new Subject<void>();
  costTypes: EstimateCostType[] = [];
  estimateColumns: EstimateItemColumn[] = [];
  estimateviews: EstimateView[] = [
    new EstimateView(Views.TakeOffView, 'Takeoff View'),
    new EstimateView(Views.AllDetailsView, 'All Details View')
  ];
  selectedEstimateView: Views;
  takeoffItems: EstimateItemDto[];
  takeoffLoading = false;
  commandExecuter: EstimateItemsExecuter;
  menuItems: Array<ContextMenuCommand> = [];
  currentSort: any = {};

  @ViewChild('flex', { static: false }) flexGrid: FlexGrid;
  @ViewChild('estimateAddItemPopup', { static: false }) estimateAddItemPopup: BsComponentModalComponent;
  @ViewChild('estimateAddItem', { static: false }) estimateAddItem: AddEstimateItemComponent;


  constructor(private route: ActivatedRoute,
    private appconfigFacade: AppconfigFacade,
    private costtypefacade: CosttypesFacade,
    private _viewState: ViewState,
    private _commandRouter: CommandRouter,
    private _commandInfo: CommandInfo,
    private readonly estimatesFacade: EstimatesFacade,
    private readonly estimateItemsFacade: EstimateItemsFacade) {
    this.menu = new TwineContextMenu(this._commandRouter, this._commandInfo);
    this.commandExecuter = new EstimateItemsExecuter(this);
  }

  ngOnInit() {
    this.estimatesFacade.seletedEstimate$.pipe(takeUntil(this.unsubscribe)).subscribe(estimate => {
      if (estimate) {
        this.estimate = estimate;
      }
    });

    this.estimateItemsFacade.selectedEstimateItems$.pipe(takeUntil(this.unsubscribe)).subscribe(result => {
      this.data = [];
      this.takeoffLoading = false;
      if (result) {
        this.takeoffItems = result.auditList;
        if (this.takeoffItems) {
          this.data = this.takeoffItems.map(item => EstimateItem.fromTakeOffVM(EstimateItemVM.fromDto(item)));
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
      this.costTypes = allCostTypes.map(costType => EstimateCostType.fromDto(costType));
    });

    this.costtypefacade.loadAllCostTypes();
    this.appconfigFacade.setNavMenuExpand(false);
    this.estimateColumns = this.getEstimateColumns();
    this.selectedEstimateView = Views.TakeOffView;
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
    this.estimatesFacade.clearEstimatesState();
    this.estimateItemsFacade.clearEstimateItemsState();
  }

  ngAfterViewInit(): void {
    this._commandInfo.createEntries();
    this.menu.createItems();
    if (this._commandRouter) {
      this._commandRouter.addCommandExecuter(this.commandExecuter);
      this._commandRouter.filter = this.columnFilter.bind(this);
    }
    setTimeout(() => {
      this.menuItems = this.getMenuItems();
    }, 1);
  }

  ///////////////////////////////// Context menu////////////////////////////////////////////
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
    this.estimateColumns.forEach(column => {
      column.allowSorting = (!column.disableSorting && this.selectedEstimateView != Views.TakeOffView);
      column.hidden = false;
    });
    this.menuItems = this.getMenuItems();
    this.currentSort = {};
    if (this.selectedEstimateView == Views.TakeOffView) {
      let data = this.data.sort((a, b) => new Date(a.createdDate as Date).getTime() - new Date(b.createdDate as Date).getTime()
      )
      this.data = [...data];
    }
  }

  menuInit(sender: Menu) {
    this.menu.initialize(sender);
    console.log(sender);
  }

  menuItemClicked(sender: Menu) {
    console.log('menuItemClicked', sender.selectedItem.name);
    this.menu.itemClicked(sender);
  }

  onMouseEnterColumnHeader(fieldName: string) {
   this.estimateColumns.forEach(column => {
     column.hovering = (column.binding === fieldName);
   })
  }

  onMouseLeaveColumnHeader(fieldName: string) {
    const col = this.estimateColumns.mustFind(c => c.binding === fieldName);
    col.hovering = false;
  }

  isHovering(fieldName: string): boolean {
    const col = this.estimateColumns.mustFind(c => c.binding === fieldName);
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

  sortColumn(colIndex: number, ascending = true) {
    let collectionView = new wijmo.CollectionView(this.data);
    let desc = new wijmo.SortDescription(this.estimateColumns[colIndex].binding, ascending);
    collectionView.sortDescriptions.push(desc);
    this.flexGrid.itemsSource = collectionView;
    this.onSortedColumn({ col: colIndex });
  }

  onSortedColumn(event: any) {
    let column = this.flexGrid.columns[event.col];
    if (column.currentSort) {
      this.currentSort = {};
      this.currentSort[column.binding] = (column.currentSort !== '-');
    }
  }

  onContextMenu(index: number) {
    this.estimateColumns[index].allowSorting = (!this.estimateColumns[index].disableSorting && this.selectedEstimateView != Views.TakeOffView);
  }

  _gridWrapper: FlexGridUpdatableWrapper;

  showEstimateAddItemPopup() {
    if (this.estimateAddItemPopup) {
      //Dont remove commented below. Need for future use.
      this.estimateAddItem.initialize();
      this.estimateAddItemPopup.show();
    }
  }

  hideEstimateAddItemPopup(event: any, type: string) {
    if (type === 'ok') {
      let items: TakeOffItem = event as TakeOffItem;

      if (items && items.TakeOffItems) {
        let gridData = items.TakeOffItems.map(item => {
          let estimateItem = new EstimateItem();
          estimateItem.id = uuidv4();
          estimateItem.CLItemId = item.id;
          estimateItem.ItemDescription = item.description;
          estimateItem.Unit = item.takeOffUnit;
          estimateItem.TakeoffQuantity = 1;
          estimateItem.createdDate = new Date();
          //TODO(VJ): Below needs to be change. For initial push i am doing like this. Appropriate calculation needed.
          //TODO(VJ): Need to consider CostCenter for calculation. Now i am summing up all costtype unitcost.
          if (item.costs && this.costTypes && this.costTypes.length > 0) {
            Object.keys(item.costs).forEach(cost => {
              let costType = this.costTypes.find(ct => ct.id === item.costs[cost].costTypeId);
              if (costType && costType.costTypeTemplate) {
                switch (costType.costTypeTemplate.id) {
                  case '1':
                    estimateItem.LaborHours += item.costs[cost].unitCost;
                    break;
                  case '3':
                    estimateItem.MaterialPrice += item.costs[cost].unitCost;
                    break;
                }
              }
            });
          }

          return estimateItem;
        });

        if (this.data && this.data.length > 0) {
          this.data = [...this.data, ...gridData];
        } else {
          this.data = [...gridData];
        }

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

  itemsSourceChangedHandler() { }

  initializeGrid(flex: FlexGrid) {
    this.flexGrid.columnFooters.rows.push(new Row(new EstimateItem()));

    this._gridWrapper = new FlexGridUpdatableWrapper(flex);

    this._viewState.initialize(this._gridWrapper);

    this.menu.setupGrid(this._gridWrapper);

    flex.cellEditEnded.addHandler((s: FlexGrid, e: CellEditEndingEventArgs) => {
      let estimateItem = e.panel.grid.rows[e.row].dataItem as EstimateItem;
      this.estimateItemsFacade.addEstimateItem(estimateItem.toTakeOffVM(this.estimate.id).toDto());
    });
  }

  getEstimateColumns(): EstimateItemColumn[] {
    let columns: EstimateItemColumn[] = [];

    let column = new EstimateItemColumn();
    column.binding = 'SerialNo';
    column.headerName = '';
    column.width = 2;
    column.hovering = false;
    column.allowDragging = false;
    column.allowContextMenu = false;
    column.disableSorting = true;
    columns.push(column);
    column.footer = new EstimateItemColumnFooter();

    column = new EstimateItemColumn();
    column.binding = 'ItemDescription';
    // TODO: Localization
    column.headerName = 'Item Description';
    column.width = 18;
    column.hovering = false;
    column.headerTextAlign = 'left';
    column.cellTextAlign = 'left';
    column.readonly = false;
    column.maxLength = 300;
    column.inputType = "text";
    columns.push(column);
    column.footer = new EstimateItemColumnFooter('single');
    column.footer.value = new EstimateItemColumnFooterValue('Totals', { 'font-size': '18px', 'line-height': '24px' });

    column = new EstimateItemColumn();
    column.binding = 'TakeoffQuantity';
    column.headerName = 'Takeoff Quantity';
    column.width = 10;
    column.readonly = false;
    column.hovering = false;
    column.inputType = "number";
    columns.push(column);
    column.footer = new EstimateItemColumnFooter('pair', 'Takeoff Quantity', new EstimateItemColumnFooterValue('0'));

    column = new EstimateItemColumn();
    column.binding = 'Unit';
    column.headerName = 'Unit';
    column.width = 10;
    column.hovering = false;
    columns.push(column);
    // TODO: Use estimate's
    column.footer = new EstimateItemColumnFooter('pair', 'Unit', new EstimateItemColumnFooterValue('sqft'));

    column = new EstimateItemColumn();
    column.binding = 'LaborHours';
    column.headerName = 'Labor Hours';
    column.cellTextAlign = 'right';
    column.width = 15;
    column.readonly = false;
    column.inputType = "number";
    column.hovering = false;
    columns.push(column);
    column.footer = new EstimateItemColumnFooter('pair', 'Labor Hours', new EstimateItemColumnFooterValue('0'));

    column = new EstimateItemColumn();
    column.binding = 'LaborTotal';
    column.headerName = 'Labor Total';
    column.cellTextAlign = 'right';
    column.width = 15;
    column.hovering = false;
    columns.push(column);
    column.footer = new EstimateItemColumnFooter('pair', 'Labor Total', new EstimateItemColumnFooterValue('$0'));

    column = new EstimateItemColumn();
    column.binding = 'MaterialPrice';
    column.headerName = 'Material Price';
    column.cellTextAlign = 'right';
    column.width = 15;
    column.readonly = false;
    column.inputType = "number";
    column.hovering = false;
    columns.push(column);
    column.footer = new EstimateItemColumnFooter('pair', 'Material Price', new EstimateItemColumnFooterValue('0'));

    column = new EstimateItemColumn();
    column.binding = 'MaterialTotal';
    column.headerName = 'Material Total';
    column.cellTextAlign = 'right';
    column.width = 15;
    column.hovering = false;
    columns.push(column);
    column.footer = new EstimateItemColumnFooter('pair', 'Material Total', new EstimateItemColumnFooterValue('$0'));

    return columns;
  }

  hideColumn(colIndex: number) {
    this.estimateColumns[colIndex].hidden = true;
  }

  removeColumn(colIndex: number) {
    this.estimateColumns.removeAtIndex(colIndex);
  }

  draggedColumn(event: any) {
    console.log(event);
    if (this._gridWrapper &&
      this._gridWrapper.grid &&
      this._gridWrapper.grid.columns &&
      this._gridWrapper.grid.columns.length > 0) {
      let estimateItemColumns: EstimateItemColumn[] = [];
      console.log(this._gridWrapper.grid.columns.map(c => c.binding));
      this._gridWrapper.grid.columns.forEach(c => {
        let column = this.estimateColumns.find(ec => ec.binding === c.binding);
        if (column) {
          estimateItemColumns.push(column);
        }
      })

      this.estimateColumns = estimateItemColumns;
    }
  }

  contextMenuOpen(event: any) {
    console.log(event);
  }

  unhideColumn(colIndex: number, type: string = 'left') {
    this.estimateColumns[colIndex].allowSorting = (!this.estimateColumns[colIndex].disableSorting && this.selectedEstimateView != Views.TakeOffView);

    let newColIndex = (type === 'right' ? (colIndex + 1) : (colIndex - 1));
    if (newColIndex >= 0 && newColIndex < this.estimateColumns.length) {
      this.estimateColumns[newColIndex].hidden = false;
    }
  }

  columnFilter(colIndex: number, item: ContextMenuCommand): boolean {
    if (item.name === EstimateItemsCommandNames.UnhideColumnLeft || item.name === EstimateItemsCommandNames.UnhideColumnRight) {
      let newColIndex: number

      if (item.name === EstimateItemsCommandNames.UnhideColumnLeft) {
        newColIndex = colIndex - 1;
      }
      else {
        newColIndex = colIndex + 1;
      }

      return newColIndex >= 0 && newColIndex < this.estimateColumns.length && this.estimateColumns[newColIndex].hidden;
    }
    else if(item.name === EstimateItemsCommandNames.HideColumn || item.name === EstimateItemsCommandNames.RemoveColumn){
      return (this.estimateColumns.filter(column=> !column.hidden).length > 2);
    }

    return true;
  }

  onKeyDownMenuItem(event: any, ctxMenu: any){
    console.log(event);
  }
}

export class EstimateItem {
  id: string;
  CLItemId: string;
  ItemDescription: string;
  TakeoffQuantity: number = 0;
  Unit: string;
  LaborHours: number = 0;
  createdDate: Date;
  get LaborTotal(): number {
    return this.LaborHours * this.TakeoffQuantity;
  }
  MaterialPrice: number = 0;
  get MaterialTotal(): number {
    return this.MaterialPrice * this.TakeoffQuantity;
  }

  static fromTakeOffVM(vm: EstimateItemVM): EstimateItem {
    let estimateItem = new EstimateItem();
    estimateItem.id = vm.itemId;
    estimateItem.CLItemId = vm.clItemId;
    estimateItem.ItemDescription = vm.clItemDescription;
    estimateItem.LaborHours = vm.clItemLaborUnitCost;
    estimateItem.Unit = vm.clItemUnit;
    estimateItem.MaterialPrice = vm.clItemMaterialUnitCost;
    estimateItem.TakeoffQuantity = vm.itemTakeoffQuantity;
    estimateItem.createdDate = vm.createdDate;
    return estimateItem;
  }

  toTakeOffVM(estimateId: string): EstimateItemVM {
    let vm = new EstimateItemVM();
    vm.groupId = estimateId;
    vm.itemId = this.id;
    vm.clItemId = this.CLItemId;
    vm.clItemDescription = this.ItemDescription;
    vm.clItemLaborUnitCost = this.LaborHours;
    vm.clItemUnit = this.Unit;
    vm.clItemMaterialUnitCost = this.MaterialPrice;
    vm.itemTakeoffQuantity = this.TakeoffQuantity;
    vm.createdDate = this.createdDate;
    return vm;
  }

  // static randomData(index: number = 1): EstimateItem {
  //   let item = new EstimateItem();
  //   item.ItemDescription = 'item ' + index;
  //   item.TakeoffQuantity = Math.floor(Math.random() * 99) + 1;
  //   item.Unit = 'sqft';
  //   item.LaborHours = Math.floor(Math.random() * 49) + 1;
  //   item.MaterialPrice = Math.floor(Math.random() * 9000) + 1000;
  //   return item;
  // }
}

export class EstimateCostType extends CostTypeDto {
  static fromDto(costType: CostTypeDto) {
    let estimateCostType = new EstimateCostType();
    estimateCostType =
    {
      ...costType,
      costTypeTemplate: CostTypeTemplates.matchTemplate(costType)
    }

    return estimateCostType;
  }

  costTypeTemplate: CostTypeTemplate;
}

export class EstimateItemColumn {
  headerName: string;
  binding: string;
  width: number;
  headerTextAlign: string;
  cellTextAlign: string;
  readonly: boolean = true;
  footer: EstimateItemColumnFooter;
  hovering: boolean;
  allowContextMenu: boolean = true;
  allowSorting: boolean = false;
  disableSorting: boolean = false;
  maxLength: number;
  inputType: string;
  hidden: boolean = false;
  allowDragging: boolean = true;
  isRequired: boolean = true;

  constructor() {
    this.headerTextAlign = 'center';
    this.cellTextAlign = 'center';
  }
}

function uuidv4() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    var r = (Math.random() * 16) | 0,
      v = c == 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// TODO: Load/update and format values; may use estimate item or appropriate structure instead
class EstimateItemColumnFooter {
  constructor(public type: string = 'empty', public label?: string, public value?: EstimateItemColumnFooterValue) { }
}

class EstimateItemColumnFooterValue {
  constructor(public text: string, public style?: object) { }
}

export enum Views {
  TakeOffView = 1,
  AllDetailsView = 2
}

class EstimateView {
  viewName: string;
  viewId: Views;

  constructor(_viewId: Views, _viewName: string) {
    this.viewId = _viewId;
    this.viewName = _viewName;
  }
}
