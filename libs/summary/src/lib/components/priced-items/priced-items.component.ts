import { Component, OnInit, ViewChild, OnDestroy } from "@angular/core";
import { formatNumber } from "@angular/common";
import { SummaryFacade } from "../../+state/summary.facade";
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { PricedItem } from "../../models/priced-item.model";
import { map, distinctUntilChanged, take, skip } from "rxjs/operators";
import { Observable, combineLatest, BehaviorSubject,  Subscription } from "rxjs";
import { PricedItemsOrderService, ItemTypeOrder } from "../../services/priced-items-order.service";
import { LocaleService } from "@hcworkspace/share";
import { PricedItemViewModel, calculateTotalLaborHours, calculateTotalPrice } from "./priced-item.view-model";
import { DxDataGridComponent } from "devextreme-angular";
import { StateService } from "../../application-services/state.service";

interface GroupRowInfo {
  key: string[],
  isExpanded: boolean,
  rowKeys: string[];
}

type PricedItemField = keyof PricedItem;
interface GroupPickerInfo {
  name: string,
  dataField: PricedItemField,
  selected: boolean
}

@Component({
  selector: 'mep-priced-items',
  templateUrl: './priced-items.component.html',
  styleUrls: ['priced-items.component.scss']
})
export class PricedItemsComponent implements OnInit, OnDestroy {

  public groupRowState: { [groupRowKey: string]: GroupRowInfo } = {};
  public groupPickerOptions: GroupPickerInfo[] = []

  public totalLaborHours$: Observable<number>;
  public totalMaterialCost$: Observable<number>;
  public gridStateKey$: BehaviorSubject<string> = new BehaviorSubject(null);

  public dataSource$: Observable<DataSource>;
  public groupPickerOptions$: BehaviorSubject<GroupPickerInfo[]>;
  public pickedGroups$: Observable<PricedItemField[]>;

  public expandedGroups: string[][] = [];
  public applyFilterWhen: any = { key: 'auto', name: 'Immediately' };
  public currentFilter = null;
  public dataSourceSort$: BehaviorSubject<any[]>;

  private readonly keyFieldName = 'id';
  private summarySubscription: Subscription;
  
  @ViewChild('pricedItemsGrid') dataGrid: DxDataGridComponent;

  get currentDate() { return Date.now() }

  get selectedPricedItems$() {
    return this.summaryFacade.selectedPricedItemIds$.pipe(distinctUntilChanged());
  }

  constructor(
    private summaryFacade: SummaryFacade,
    private stateService: StateService,
    private localeService: LocaleService,
    private itemTypeOrderService: PricedItemsOrderService) {
  }

  ngOnInit() {
    this.stateService.userId$.pipe(
      map(userId => `priced-items-grid-user-state-${userId}`)
    ).subscribe(this.gridStateKey$);

    this.totalLaborHours$ = this.summaryFacade.pricedItems$.pipe(
      map(items => items.reduce((current, item) => current + calculateTotalLaborHours(item.laborHours, item.laborFactor, item.quantity), 0))
    );

    this.totalMaterialCost$ = this.summaryFacade.pricedItems$.pipe(
      map(items => items.reduce((current, item) => current + calculateTotalPrice(item.quantity, item.netPrice), 0))
    );

    this.groupPickerOptions = [
      { name: 'Drawing', dataField: 'drawingName', selected: false },
      { name: 'System', dataField: 'system', selected: false },
      { name: 'Material', dataField: 'material', selected: false },
      { name: 'Item Type', dataField: 'itemType', selected: false },
      { name: 'Manufacturer', dataField: 'manufacturer', selected: false }
    ];

    this.groupPickerOptions$ = new BehaviorSubject(this.groupPickerOptions);

    this.pickedGroups$ = this.groupPickerOptions$.pipe(
      map(items => items.filter(item => item.selected === true)),
      map(items => items.map(item => item.dataField)),
      map(items => items ? items : [])
    );

    this.summarySubscription = this.summaryFacade.summary$.pipe(
      skip(1)
    ).subscribe(
      summary => this.summaryFacade.saveSummary(summary)
    );

    this.dataSourceSort$ = new BehaviorSubject([]);
    this.dataSource$ = combineLatest(this.summaryFacade.pricedItems$, this.pickedGroups$, this.dataSourceSort$).pipe(
      map(([items, groups, sort]) => {
        const rolledUpItems = this.itemRollUp(items, 'fittingId', 'size', ...groups);
        return new DataSource({
          store: new ArrayStore({
            data: rolledUpItems,
            key: this.keyFieldName,
            onUpdating: (key, update) => this.dataSourceUpdating(update, rolledUpItems.find(x => x.id === key))
          }),
          sort: sort,
          filter: this.currentFilter
        });
      })
    );
  }

  ngOnDestroy() {
    if(this.summarySubscription) { this.summarySubscription.unsubscribe(); }
    if(this.gridStateKey$) { this.gridStateKey$.unsubscribe(); }
  }

  dataSourceUpdating(update, pricedItem: PricedItemViewModel) {
    const updatePropertyName = Object.keys(update)[0];
    const updateValue = Object.values<number>(update)[0];

    switch (updatePropertyName) {
      case 'discountMultiplier':
        {
          this.summaryFacade.updatePricedItemDiscountMultiplier(pricedItem.getItemIds(), updateValue);
          break;
        }
      case 'netPrice':
        {
          this.summaryFacade.updatePricedItemNetPrice(pricedItem.getItemIds(), updateValue);
          break;
        }
      case 'laborHours':
        {
          this.summaryFacade.updatePricedItemLaborHours(pricedItem.getItemIds(), updateValue);
          break;
        }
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
    this.groupRowState[e.key.toString()].isExpanded = true;
  }

  onRowCollapsing(e) {
    this.groupRowState[e.key.toString()].isExpanded = false;
  }

  onContentReady(e) {

    for (const groupInfo of Object.values(this.groupRowState)) {
      if (groupInfo.isExpanded) {
        e.component.expandRow(groupInfo.key)
      }
    }

    const currentSort: Array<any> = this.dataGrid.instance.getDataSource().sort();
    
    if (currentSort === null) { return; }

    const sortFunctionIndex = currentSort.findIndex(sortItem => typeof sortItem.selector === 'function');
    
    if (sortFunctionIndex === currentSort.length - 1 && currentSort.length > 0) return;

    if (currentSort[currentSort.length - 1] === 'itemType') return;

    const itemTypeGroupItem = this.groupPickerOptions.find(item => item.dataField === 'itemType');

    if (itemTypeGroupItem && itemTypeGroupItem.selected === true) return;

    if (sortFunctionIndex !== -1) {
      currentSort.splice(sortFunctionIndex, 1);
    }

    currentSort.push('itemType');
    this.dataSourceSort$.next(currentSort);
    this.dataGrid.instance.getDataSource().load();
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

    // Clear group state on both ungroup all and ungroup of a specific column as it will be re-built.
    if (e.fullName.indexOf(".groupIndex") > 1 && (!e.value && e.previousValue === 0 || e.value === -1)) {
      this.groupRowState = {};
    }
  }

  isGroupSelected(e) {

    const groupInfo = this.groupRowState[e.key.toString()];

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

    const groupInfo = this.groupRowState[e.key.toString()];

    if (!groupInfo || isChecked === undefined) return;

    isChecked ? e.component.selectRows(groupInfo.rowKeys, true) : e.component.deselectRows(groupInfo.rowKeys);
  }

  onRowPrepared(e) {

    if (e.rowType !== "group") return;

    const groupRowKey = e.key.toString();

    if (!this.groupRowState[groupRowKey]) {
      const groupRowInfo = {
        key: e.key,
        isExpanded: e.data.items ? true : false,
        rowKeys: [],
      };

      this.setRowKeysForGroup(groupRowInfo, e.data);

      this.groupRowState[groupRowKey] = groupRowInfo;
    }
  }

  onEditorPreparing(e) {
    if (e.dataField === 'discountMultiplier' && e.row.data.price === 0) {
      e.component.cancelEditData();
    }
    else if (e.editorOptions) {
      e.editorOptions.onKeyDown = ({event}) => {
        if(event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.stopPropagation();
        }
      },
      e.editorOptions.onFocusIn = ({element}) => {
        const input = element.querySelector('.dx-texteditor-input')
        if (input) input.select();
      }
    }
  }

  customizeExcelCell(options) {
    if (options.gridCell.rowType === 'data') {
      switch (options.gridCell.column.dataField) {
        case 'discountMultiplier':
          if (options.gridCell.data.price === 0) { options.value = undefined; };
          options.numberFormat = '0.000';
          break;
        case 'laborHours':
        case 'totalLabor':
          options.numberFormat = '0.000'
          break;
        case 'quantity':
        case 'price':
        case 'netPrice':
        case 'totalPrice':
          options.numberFormat = '0.00'
          break;
      }
    }
  }

  onToolbarPreparing(e) {
    const items: [{ location: string, template: string, name?: string, click?: any }] = e.toolbarOptions.items;

    items.unshift({
      location: 'before',
      template: 'groupPicker'
    })

    const exportButton = items.find(i => i.name === 'exportButton');
    exportButton.template = 'exportButton';
  }

  exportToExcel() {
    this.selectedPricedItems$.pipe(take(1)).subscribe(
      selected => this.dataGrid.instance.exportToExcel(selected.length > 0));
  }

  applyMissingInformationFilter() {
    this.currentFilter = [
      ['!', ['netPrice', '>', 0]],
      'or',
      ['!', ['laborHours', '>', 0]]
    ];
    this.dataGrid.instance.filter(this.currentFilter);
  }

  clearFilter() {
    this.currentFilter = null;
    this.dataGrid.instance.clearFilter();
  }

  groupPickerSelectionChanged(e) {

    e.addedItems.forEach((column) => {
      this.dataGrid.instance.columnOption(column.dataField, 'groupIndex', Object.values(this.groupRowState).length);
      this.groupPickerOptions.find(item => item.dataField === column.dataField).selected = true;
    });

    e.removedItems.forEach((column) => {
      this.dataGrid.instance.columnOption(column.dataField, 'groupIndex', -1);
      this.groupPickerOptions.find(item => item.dataField === column.dataField).selected = false;
    });

    this.groupPickerOptions$.next(this.groupPickerOptions);
  }

  private setRowKeysForGroup(groupInfo: GroupRowInfo, groupRowData) {

    const dataItems = groupRowData.items || groupRowData.collapsedItems;

    for (let i = 0; i < dataItems.length; i++) {
      const childItems = dataItems[i].items || dataItems[i].collapsedItems;
      if (childItems) {
        this.setRowKeysForGroup(groupInfo, dataItems[i]);
      } else {
        groupInfo.rowKeys.push(dataItems[i][this.keyFieldName]);
      }
    }
  }

  getItemTypeSortValue = (rowData): ItemTypeOrder => {
    return { subProductName: rowData.subProductName, itemType: rowData.itemType }
  };

  sortPricedItemsByItemType = (item1: ItemTypeOrder, item2: ItemTypeOrder) => {

    return this.itemTypeOrderService.compareItemTypes(item1, item2);

  }

  sortForItemTypeGrouping = (options) => {

    if (options.name === "itemTypeSummary") {
      switch (options.summaryProcess) {
        case "start":
          options.totalValue = -1;
          break;
        case "calculate":
          const value = this.itemTypeOrderService.getItemTypeIndex(options.value.itemType);
          options.totalValue = value; 
          break;
      }
    }
  }

  private itemRollUp = (items: PricedItem[], ...keys: PricedItemField[]) => {
    const modelMap: { [key: string]: PricedItemViewModel; } = {};
    items.forEach((item) => {
      const mapKey = keys.reduce((key, rollUpKey) => key += item[rollUpKey], '');
      modelMap[mapKey] = modelMap[mapKey] || new PricedItemViewModel();
      modelMap[mapKey].addItem(item);
    });
    return Object.values(modelMap);
  }

  get allowEditing$(): Observable<boolean> {
    return this.pickedGroups$.pipe(map(groups => groups.length === 0));
  }

  get isEditableClass$(): Observable<string> {
    return this.allowEditing$.pipe(map(allowEditing => allowEditing === true ? 'editable-cell' : ''));
  }

  saveState = (state: { selectedRowKeys: string[] }) => {
    state.selectedRowKeys = [];
    localStorage.setItem(this.gridStateKey$.value, JSON.stringify(state));
  }

  loadState = () => {
    try {
      return JSON.parse(localStorage.getItem(this.gridStateKey$.value));
    }
    catch
    {
      return undefined;
    }
  }
}
