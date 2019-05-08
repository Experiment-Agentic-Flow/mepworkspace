import { Component, OnInit, LOCALE_ID, Inject } from "@angular/core";
import { formatNumber } from "@angular/common";
import { SummaryFacade } from "../../+state/summary.facade";
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { PricedItemViewModel, calculateTotalLabor, calculateTotalPrice } from "../../models/priced-item.view-model";
import { PricedItem } from "../../models/priced-item.model";
import { UpdatablePropertyNames } from "../../+state/summary.reducer";
import { map, tap, distinctUntilChanged, take, switchMap, switchMapTo } from "rxjs/operators";
import { Observable, BehaviorSubject, combineLatest } from "rxjs";
import { LocaleService } from "@hcworkspace/share";
import { RolledUpItemViewModel } from "./rolledup-item.view-model";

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
export class PricedItemsComponent implements OnInit {
  get currentDate() { return Date.now() }

  get selectedPricedItems$() {
    return this.summaryFacade.selectedPricedItemIds$.pipe(distinctUntilChanged());
  }

  public groupState: { [groupRowKey: string]: GroupInfo } = {};
  public totalLaborHours$: Observable<number>;
  public totalMaterialCost$: Observable<number>;
  public dataSource$: Observable<DataSource>;
  public currentFilter = { key: 'auto', name: 'Immediately' };
  private readonly keyFieldName = 'id';
  
  //private groupChangedSource: BehaviorSubject<string> = new BehaviorSubject('');
  //private group$ = this.groupChangedSource.asObservable();

  constructor(private summaryFacade: SummaryFacade, private localeService: LocaleService) { }

  private itemRollUp = <k extends keyof PricedItem>(items: PricedItem[], ...keys: k[]) => {
    const updateDiscountMultiplier = (id, value) => this.summaryFacade.updatePricedItemDiscountMultiplier(id, value);
    const updateNetPrice = (id, value) => this.summaryFacade.updatePricedItemNetPrice(id, value);
    const updateLaborHours = (id, value) => this.summaryFacade.updatePricedItemLaborHours(id, value);
    
    const modelMap: { [key: string]: RolledUpItemViewModel; } = { };
    items.forEach((item) => {
      const mapKey = keys.reduce((key, rollUpKey) => key += item[rollUpKey], '');
      modelMap[mapKey] = modelMap[mapKey] || new RolledUpItemViewModel(updateDiscountMultiplier, updateNetPrice, updateLaborHours);
      modelMap[mapKey].addItem(item);
    });
    return Object.values(modelMap);
  }

  ngOnInit() {
    this.totalLaborHours$ = this.summaryFacade.pricedItems$.pipe(
      map(items => items.reduce((current, item) => current + calculateTotalLabor(item), 0))
    );

    this.totalMaterialCost$ = this.summaryFacade.pricedItems$.pipe(
      map(items => items.reduce((current, item) => current + calculateTotalPrice(item), 0))
    );

    this.dataSource$ = this.summaryFacade.pricedItems$.pipe(
      map((items) => this.itemRollUp(items, 'fittingId', 'size')),
      map(data => new DataSource({
        store: new ArrayStore({
          data: data,
          key: this.keyFieldName
        })
      }))
    );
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
    for (const groupInfo of Object.values(this.groupState)) {
      if (groupInfo.isExpanded) {
        e.component.expandRow(groupInfo.key)
      }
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

  onOptionChanged(e) {
    // Clear group state on both ungroup all and ungroup of specific column.
    if (e.fullName.indexOf(".groupIndex") > 1 && ((!e.value && e.previousValue === 0) || e.value === -1)) {
      this.groupState = {};
    }
    else if(e.fullName.indexOf(".groupIndex") > 1 && e.value === 0) {
      //this.groupChangedSource.next('system');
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

    const groupInfo = this.groupState[e.key.toString()];

    if (!groupInfo || isChecked === undefined) return;

    isChecked ? e.component.selectRows(groupInfo.rowKeys, true) : e.component.deselectRows(groupInfo.rowKeys);
  }

  onRowPrepared(e) {

    if (e.rowType !== "group") return;

    const groupRowKey = e.key.toString();

    if (!this.groupState[groupRowKey]) {
      const groupInfo = {
        //field: e.columns[e.groupIndex].dataField,
        key: e.key,
        isExpanded: e.data.items ? true : false,
        rowKeys: [],
      };

      this.setRowKeysForGroup(groupInfo, e.data);

      this.groupState[groupRowKey] = groupInfo;
      //this.groupChangedSource.next(groupInfo.field);
    }
  }

  onEditorPreparing(e) {
    if (e.dataField === 'discountMultiplier' && e.row.data.price === 0) {
      e.component.cancelEditData();
    }
    else if(e.editorOptions) {
      e.editorOptions.onFocusIn = (args) => { 
        const input = args.element.querySelector('.dx-texteditor-input')
        if(input) input.select();
      }
    }
  }

  customizeExcelCell(options) {
    
    if (options.gridCell.rowType === 'data' && options.gridCell.column.dataField === 'discountMultiplier' && options.gridCell.data.price === 0) {
      options.value = undefined;
    }
    
  }

  private setRowKeysForGroup(groupInfo: GroupInfo, groupRowData) {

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
}
