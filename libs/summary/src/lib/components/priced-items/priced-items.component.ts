import { Component, OnInit, LOCALE_ID, Inject, ViewChild, AfterViewInit } from "@angular/core";
import { formatNumber } from "@angular/common";
import { SummaryFacade } from "../../+state/summary.facade";
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { PricedItemViewModel, calculateTotalLabor, calculateTotalPrice } from "../../models/priced-item.view-model";
import { PricedItem } from "../../models/priced-item.model";
import { UpdatablePropertyNames } from "../../+state/summary.reducer";
import { map, tap, distinctUntilChanged, take } from "rxjs/operators";
import { Observable, Subject, combineLatest, BehaviorSubject, fromEvent } from "rxjs";
import { LocaleService } from "@hcworkspace/share";
import { PricedItemsOrderService, ItemTypeOrder } from "../../services/priced-items-order.service";
import { DxDataGridComponent } from "devextreme-angular";

declare interface GroupInfo {
  key: string[],
  isExpanded: boolean,
  rowKeys: string[];
}

@Component({
  selector: 'mep-priced-items',
  templateUrl: './priced-items.component.html',
  styleUrls: ['priced-items.component.scss']
})
export class PricedItemsComponent implements OnInit, AfterViewInit {
  
  get currentDate() { return Date.now() }

  get selectedPricedItems$() {
    return this.summaryFacade.selectedPricedItemIds$.pipe(distinctUntilChanged());
  }

  @ViewChild('pricedItemsGrid') dataGrid: DxDataGridComponent;
  public groupState: { [groupRowKey: string]: GroupInfo } = {};
  public totalLaborHours$: Observable<number>;
  public totalMaterialCost$: Observable<number>;
  public dataSource$: Observable<DataSource>;
  public expandedGroups: string[][] = [];
  public currentFilter = { key: 'auto', name: 'Immediately' };

  private readonly keyFieldName = 'id';
  private pricedItemTypeOrder: ItemTypeOrder[];
  private sortFunction;
  public dataSourceSort$: BehaviorSubject<any[]>;
  
  constructor(private summaryFacade: SummaryFacade, private localeService: LocaleService, private itemOrderService: PricedItemsOrderService) { 
   
  }

  ngOnInit() {
    
    this.pricedItemTypeOrder = this.itemOrderService.getItemTypeOrder();

    this.totalLaborHours$ = this.summaryFacade.pricedItems$.pipe(
      map(items => items.reduce((current, item) => current + calculateTotalLabor(item), 0))
    );

    this.totalMaterialCost$ = this.summaryFacade.pricedItems$.pipe(
      map(items => items.reduce((current, item) => current + calculateTotalPrice(item), 0))
    );

    this.dataSourceSort$ = new BehaviorSubject([]);
    this.dataSource$ = combineLatest(this.summaryFacade.pricedItems$, this.dataSourceSort$).pipe(
      // distinctUntilChanged(([_, sortBefore], [__, sortAfter]) => {
      //   // console.log('compare sort');
      //   // console.dir(sortBefore);
      //   // console.dir(sortAfter);
      //   const sortItemBefore = sortBefore[sortBefore.length - 1];
      //   const sortItemAfter= sortAfter[sortAfter.length - 1]
      //   return (sortItemBefore === sortItemAfter &&  sortItemAfter!== undefined && sortItemAfter.selector !== undefined && typeof sortItemAfter.selector === 'function');
      // }),
        
      // tap(([pricedItems, sort]) => {
      //   console.log('data source');
      //   console.dir(sort)
      // }),
      map(([pricedItems, sort]) => new DataSource({
        store: new ArrayStore({
          data: pricedItems.map(pricedItem => new PricedItemViewModel(pricedItem)),
          key: this.keyFieldName,
          onUpdating: (key, update) => this.dataSourceUpdating(key, update)
        }),
        sort: sort
      })));
    
    this.dataSource$.pipe(tap(ds => { console.log('sort'); console.table(ds.sort()) }));

  }

  ngAfterViewInit(): void {
    const sort = this.dataGrid.instance.getDataSource().sort();
    this.sortFunction = sort[0];
    this.dataSourceSort$.next(this.sortFunction);
  }

  dataSourceUpdating(key: string, update: Partial<Pick<PricedItem, UpdatablePropertyNames>>) {
    if(update.discountMultiplier !== undefined) {
      this.summaryFacade.updatePricedItemDiscountMultiplier(key, update.discountMultiplier);
    }

    if(update.netPrice !== undefined) {
      this.summaryFacade.updatePricedItemNetPrice(key, update.netPrice);
    }

    if(update.laborHours !== undefined) {
      this.summaryFacade.updatePricedItemLaborHours(key, update.laborHours);
    }
  }

  onExporting(e) {
    e.component.beginUpdate();
    e.component.columnOption('priceUnit', 'visible', true);
    e.component.columnOption('laborFactor', 'visible', false);
  };

  onExported(e) {
    e.component.columnOption('priceUnit', 'visible', false);
    e.component.columnOption('laborFactor', 'visible', true);
    e.component.endUpdate();
  }

  onRowExpanding(e) {
    this.groupState[e.key.toString()].isExpanded = true;
  }

  onRowCollapsing(e) {
    this.groupState[e.key.toString()].isExpanded = false;
  }

  onContentReady(e) {
    for (const [_, groupInfo] of Object.entries(this.groupState)) {
      if (groupInfo.isExpanded) {
        e.component.expandRow(groupInfo.key)
      }
    }
    let currentSort = this.dataGrid.instance.getDataSource().sort();
    let hasSortFunction = false;
    let sortFunctionIndex = -1;
    if (currentSort) {
      for (let i = 0; i < currentSort.length; i++) {
        const sortItem = currentSort[i];
        if (typeof sortItem.selector === 'function') {
          if (i !== currentSort.length - 1) {
            sortFunctionIndex = i;
          }
          else {
            hasSortFunction = true;
            break;
          }
        }
      }
    }
    else {
      currentSort = [];
    }
    
    if (sortFunctionIndex !== -1) {
      currentSort.splice(sortFunctionIndex, 1);
    }

    if (!hasSortFunction) {
      currentSort.push('itemType');
      this.dataSourceSort$.next(currentSort);
      this.dataGrid.instance.getDataSource().load();
    }
  }

  onSelectionChanged(e) {
    this.summaryFacade.updateSelectedPricedItems(e.selectedRowKeys);
  }

  formatPriceSummaryTotal = (e) => {
    return formatNumber(parseFloat(e.value), this.localeService.getCountryCode(), '1.2-2');
  }

  formatLaborSummaryTotal = (e) => {
    return formatNumber(parseFloat(e.value), this.localeService.getCountryCode(), '1.3-3');
  }

  formatEditedCell(cell) {
    if (cell.column.allowEditing) {
      return cell.data[cell.column.dataField + 'ManuallyChanged'];
    }
    return false;
  }

  isWarningNecessary(cellInfo) {
    return (cellInfo.column.dataField === 'netPrice' || cellInfo.column.dataField === 'laborHours') && !cellInfo.value;
  }

  onOptionChanged(e) {
    // Clear group state on both ungroup all and ungroup of specific column.
    if (e.fullName.indexOf(".groupIndex") > 1 && ((!e.value && e.previousValue === 0) || e.value === -1)) {
      this.groupState = {};
    }
  }

  isGroupSelected(e) {

    const groupInfo = this.groupState[e.key.toString()];

    if (!groupInfo) return;

    return this.selectedPricedItems$.pipe(take(1)).pipe(
      map((selectedRowKeys) => {
        let selectedRowsCount = 0;
        for (let i = 0; i < groupInfo.rowKeys.length; i++) {
          if (selectedRowKeys.indexOf(groupInfo.rowKeys[i]) >= 0) {
            selectedRowsCount++;
          }
          else if (selectedRowsCount > 1) { break; }
        }

        return (selectedRowsCount === groupInfo.rowKeys.length ? true : (selectedRowsCount > 0 ? undefined : false));
      }));
  }

  toggleGroupRowSelection(isChecked, e) {

    if (isChecked === undefined) return;

    const groupInfo = this.groupState[e.key.toString()];

    isChecked ? e.component.selectRows(groupInfo.rowKeys, true) : e.component.deselectRows(groupInfo.rowKeys);
  }

  onRowPrepared(e) {

    if (e.rowType !== "group") return;

    const groupRowKey = e.key.toString();

    if (!this.groupState[groupRowKey]) {
      const groupInfo = {
        key: e.key,
        isExpanded: e.data.items ? true : false,
        rowKeys: [],
      };

      this.getRowKeysForGroup(groupInfo, e.data);

      this.groupState[groupRowKey] = groupInfo;
    }
  }

  onEditorPreparing(e) {

    if (e.dataField === 'discountMultiplier' && e.row.data.price === 0) {
      e.component.cancelEditData();
    }
    else if(e.editorOptions) {
      e.editorOptions.onFocusIn = (args) => args.element.querySelector('.dx-texteditor-input').select(); 
    }
  }

  customizeExcelCell(options) {
    
    if (options.gridCell.rowType === 'data' && options.gridCell.column.dataField === 'discountMultiplier' && options.gridCell.data.price === 0) {
      options.value = undefined;
    }
    
  }

  private getRowKeysForGroup(groupInfo: GroupInfo, groupRowData) {

    const dataItems = groupRowData.items || groupRowData.collapsedItems;

    for (let i = 0; i < dataItems.length; i++) {
      const childItems = dataItems[i].items || dataItems[i].collapsedItems;
      if (childItems) {
        this.getRowKeysForGroup(groupInfo, dataItems[i]);
      } else {
        groupInfo.rowKeys.push(dataItems[i][this.keyFieldName]);
      }
    }
  }

  getItemTypeSortValue = (rowData): ItemTypeOrder => {
    return { subProductName: rowData.subProductName, itemType: rowData.itemType }
  };

  sortPricedItemsByItemType = (item1 : ItemTypeOrder, item2: ItemTypeOrder) => {

    // console.log('<---');
    // console.table([item1,item2]);
    console.log('sort comparer');
    const item1Index = this.pricedItemTypeOrder.findIndex(item => item.subProductName === item1.subProductName && item.itemType === item1.itemType);
    const item2Index = this.pricedItemTypeOrder.findIndex(item => item.subProductName === item2.subProductName && item.itemType === item2.itemType);

    if (item1Index === item2Index) return 0;
    if (item1Index === -1) return -1;
    if (item2Index === -1) return 1;
    // if (item1Index < item2Index){
    //   console.log('before');
    // }
    // else{
    //   console.log('after');
    // }
    // console.log('--->');

    return item1Index < item2Index ? -1 : 1;

  }
}
