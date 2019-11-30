import { SummaryService } from './../../services/summary.service';
import { Component, ViewChild, OnDestroy } from "@angular/core";
import { formatDate, getCurrencySymbol, formatNumber } from "@angular/common";
import { SummaryFacade } from "../../+state/summary.facade";
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { PricedItem } from "../../models/priced-item.model";
import { map, distinctUntilChanged, take, skip, takeWhile } from "rxjs/operators";
import { Observable, combineLatest, BehaviorSubject, of } from "rxjs";
import { PricedItemsOrderService, ItemTypeOrder } from "../../services/priced-items-order.service";
import { PricedItemViewModel, calculateTotalLaborHours, calculateTotalPrice } from "./priced-item.view-model";
import { DxDataGridComponent } from "devextreme-angular";
import { StateService } from "../../application-services/state.service";
import { PriceUpdateStatus } from "../../models/price-update-status.enum";
import { EstimatesFacade, LicenseFacade } from "@hcworkspace/persist";
import { watch } from "rxjs-watcher";
import { VendorView, VendorModel } from "../../models/vendor.model";
import { MantaEmailRequestModel } from "@hcworkspace/share";

interface GroupRowInfo {
  key: string[],
  isExpanded: boolean,
  rowKeys: string[];
}

type PricedItemField = keyof PricedItem;
interface GroupPickerInfo {
  name: string,
  dataField: PricedItemField
}

@Component({
  selector: 'mep-priced-items',
  templateUrl: './priced-items.component.html',
  styleUrls: ['priced-items.component.scss']
})
export class PricedItemsComponent implements OnDestroy {

  public showBusy$: Observable<boolean>;

  public showSendQuote: boolean = false;
  sendQuoteModel: MantaEmailRequestModel;
  public groupRowState: { [groupRowKey: string]: GroupRowInfo } = {};
  public groupPickerOptions: GroupPickerInfo[] = [
    { name: 'Drawing', dataField: 'drawingName' },
    { name: 'System', dataField: 'system' },
    { name: 'Material', dataField: 'material' },
    { name: 'Item Type', dataField: 'itemType' },
    { name: 'Manufacturer', dataField: 'manufacturer' },
    { name: 'Vendor', dataField: 'vendor' }
  ];

  vendors$ = this.summaryFacade.vendors$;
  vendorList: VendorView[];
  alive = true;
  public totalLaborHours$: Observable<number>;
  public totalMaterialCost$: Observable<number>;
  public gridStateKey$: BehaviorSubject<string> = new BehaviorSubject(null);

  public dataSource$: Observable<DataSource>;
  public pickedGroups$ = new BehaviorSubject([]);

  public expandedGroups: string[][] = [];
  public applyFilterWhen: any = { key: 'auto', name: 'Immediately' };
  public currentFilter = null;
  public currentDate = Date.now();

  private readonly keyFieldName = 'id';

  currency$ = this.estimatesFacade.currency$;
  currencySymbol$: Observable<string>;
  countryCode: string;

  @ViewChild('pricedItemsGrid', { static: false }) dataGrid: DxDataGridComponent;

  get selectedPricedItems$() {
    return this.summaryFacade.selectedPricedItemIds$.pipe(distinctUntilChanged());
  }

  get allowEditing$(): Observable<boolean> {
    return this.pickedGroups$.pipe(takeWhile(() => this.alive),
      map(groups => groups.length === 0));
  }

  get isEditableClass$(): Observable<string> {
    return this.allowEditing$.pipe(map(allowEditing => allowEditing === true ? 'editable-cell' : ''));
  }

  constructor(
    private summaryFacade: SummaryFacade,
    private stateService: StateService,
    private itemTypeOrderService: PricedItemsOrderService,
    private estimatesFacade: EstimatesFacade,
    private licenseFacade: LicenseFacade,
    private summaryService: SummaryService) {

    this.summaryFacade.summary$.pipe(takeWhile(() => this.alive),
      skip(1)).subscribe(summary => this.summaryFacade.saveSummary(summary));

    this.showBusy$ = combineLatest([
      this.summaryFacade.summaryLoaded$,
      this.summaryFacade.priceUpdateStatus$
    ]).pipe(map(([loaded, status]) => status == PriceUpdateStatus.Pending || !loaded)
    );

    this.sendQuoteModel = {
      subject: "Vendor Quote",
      //estimatorName: "",
      fromName: "",
      fromAddress: "",
      //numItems: 69,
      vendors: [
        // { vendorName: "",
        //   vendorEmail: ""
        // }
      ],
      //documentType: "excel",
      textContent: "",
      htmlContent: "",
      estimateName: "",
      tenantName: "",
      summary: null,
      attachments: []
    }

    this.stateService.sessionToken$.pipe(takeWhile(() => this.alive)).subscribe(x => {
      this.sendQuoteModel.fromName = x.name;
      this.sendQuoteModel.fromAddress = x.email;
    });



    this.stateService.userId$.pipe(takeWhile(() => this.alive),
      map(userId => `priced-items-grid-user-state-${userId}`)).subscribe(this.gridStateKey$);

    this.pickedGroups$.pipe(takeWhile(() => this.alive)).subscribe(columns => {
      if (!this.dataGrid || !this.dataGrid.instance) { return; }

      this.dataGrid.instance.clearGrouping();

      for (let i = 0; i < columns.length; i++) {
        this.dataGrid.instance.columnOption(columns[i], 'groupIndex', i);
      }
    });

    this.totalLaborHours$ = this.summaryFacade.pricedItems$.pipe(
      map(items => items.reduce((current, item) => current + calculateTotalLaborHours(item.laborHours, item.laborFactor, item.quantity), 0))
    );

    this.totalMaterialCost$ = this.summaryFacade.pricedItems$.pipe(
      map(items => items.reduce((current, item) => current + calculateTotalPrice(item.quantity, item.netPrice), 0))
    );


    this.dataSource$ = combineLatest([this.summaryFacade.pricedItems$, this.pickedGroups$]).pipe(
      map(([items, groups]) => {
        const rolledUpItems = this.itemRollUp(items, 'fittingId', 'size', ...groups);
        return new DataSource({
          store: new ArrayStore({
            data: rolledUpItems,
            key: this.keyFieldName,
            onUpdating: (key, update) => this.dataSourceUpdating(update, rolledUpItems.find(x => x.id === key))
          }),
          filter: this.currentFilter
        });
      }));

    this.summaryFacade.vendors$.pipe(
      watch('vendors', 500),
      takeWhile(() => this.alive)).subscribe(v => {
        if (v) {
          this.vendorList = v;
        }
        else {
          this.vendorList = new Array<VendorModel>();
        }
      });

  }

  ngOnInit() {
    this.currencySymbol$ = this.currency$.pipe(
      take(1),
      map(data => {
        return getCurrencySymbol(data.toString(), "narrow");
      }
      ));

    this.licenseFacade.isUkLicenseFlag$.pipe(take(1)).subscribe(isUKLicense => {
      if (isUKLicense) {
        this.countryCode = "en-GB";
      } else {
        this.countryCode = "en-US";
      }
    });
  }

  dataSourceUpdating(update, pricedItem: PricedItemViewModel) {
    const updatePropertyName = Object.keys(update)[0];
    const updateValue = Object.values<number>(update)[0];
    const updateValuetring = Object.values<string>(update)[0];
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
      case 'vendor':
        {
          this.summaryFacade.updatePricedItemVendor(pricedItem.getItemIds(), updateValuetring);
          break;
        }
    }
  }

  lookupColumnOptions = {
    placeholder: "Enter or Select",
    acceptCustomValue: true,
    onCustomItemCreating: function (args) {
      const newItem: VendorView = { vendor: args.text };
      this.vendorList.unshift(newItem);//application state has the new value, but updating client was found to be
      //no wait time/latency to make instantly available
      return newItem;
    }.bind(this)
  }

  onExporting(e) {
    e.component.beginUpdate();
    e.component.columnOption('priceUnit', 'visible', true);
    e.component.columnOption('laborFactor', 'visible', false);
    e.fileName = `Priced items ${formatDate(new Date(), 'yyyy-MM-dd-HH-mm', 'en')}`;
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
  }

  onSelectionChanged(e) {
    this.summaryFacade.updateSelectedPricedItems(e.selectedRowKeys);
  }

  formatPriceSummaryTotal = (e) => {
    return formatNumber(parseFloat(e.value), this.countryCode, '1.2-2');
  }

  formatLaborSummaryTotal = (e) => {
    return formatNumber(parseFloat(e.value), this.countryCode, '1.3-3');
  }


  isManuallyChanged(cell) {
    if (cell.column.allowEditing) {
      return cell.data[cell.column.dataField + 'ManuallyChanged'];
    }
    return false;
  }

  isWarningNecessary(cellInfo) {
    return (cellInfo.column.dataField === 'netPrice' || cellInfo.column.dataField === 'laborHours') && !cellInfo.value;
  }

  isPriceChanged$(cell): Observable<boolean> {
    const res = cell.column.dataField == 'price' && cell.data.isPriceChanged
      ? this.summaryFacade.priceUpdateStatus$.pipe(map(status => status == PriceUpdateStatus.Success))
      : of(false);

    return res;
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
      e.editorOptions.onKeyDown = ({ event }) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.stopPropagation();
        }
      },
        e.editorOptions.onFocusIn = ({ element }) => {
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
    });
  }

  exportToExcel() {
    this.selectedPricedItems$.pipe(takeWhile(() => this.alive), take(1)).subscribe(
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

  applyPricingUpdate() {
    this.summaryFacade.applyPricingUpdate();
  }

  clearFilter() {
    this.currentFilter = null;
    this.dataGrid.instance.clearFilter();
  }

  showSendGroupPanel() {
    //console.log("showing");
    this.showSendQuote = true;
  }

  closeSendQuotePanel() {
    //console.log("hiding");
    this.showSendQuote = false;
  }

  onSendQuotePanel(sendQuoteModel: MantaEmailRequestModel) {
    {
    //todo: subscrive to this.selectedPricedItems$ to send as summary payload

      //todo: confirming we should retire toAddress toName to instead use  vendors: VendorInfo[] for mulltiple recipients?
      //can sendgrid nuget handle sending one email out with private To recipients; other recipients don't see the list of to recipients?

      //testing w/dummay payload for now
      let _sendQuoteModel = new MantaEmailRequestModel();
      _sendQuoteModel = {
        // "toAddress": "karen_callaghan@trimble.com",
        // "toName": "karen",
        vendors: [
          {
            vendorName: "karen",
            vendorEmail: "karen_callaghan@trimble.com"
          }
        ],
        fromAddress: "testaddresssender@test.test",
        fromName: "test sender",
        subject: "test email attachment",
        textContent: "This is a test email",
        htmlContent: "string",
        estimateName: "string",
        tenantName: "string",
        attachments: [],
        summary: {
          id: "string",
          pricedItems: [ {
            id: "string",
            fittingId: "string",
            system: "string",
            material: "string",
            materialImage: "string",
            itemDescription: "string",
            itemType: "string",
            manufacturer: "string",
            size: "string",
            quantity: 0,
            isPriceChanged: true,
            price: 0,
            drawingName: "string",
            discountMultiplier: 0,
            discountMultiplierManuallyChanged: true,
            netPrice: 0,
            netPriceManuallyChanged: true,
            laborHours: 0,
            laborHoursManuallyChanged: true,
            laborFactor: 0,
            vendor: "string",
            quantityUnit: "",
            priceUnit: "",
            subProductName: ""
          }]
        }
      }

       
      //do we want to go through data persistence on this fire and forget email
      //or just call into summary service api directly?
      //note: have to address updating the summary datasource for both 1.) the vendor quote group 
      //that they want to be a hidden column but groupable
      //and 2.) how to handle the vendor email (top of stack..is it contented to vendor or a separate column in summary)
      //and what piece of this vendor quote routine should handle the updates to the summary grid datasource for the new 
      //datapoints: quotegroup and vendor email
      //use data persistence for now assuming we'll need some sort of reducing on summary contents
      this.summaryFacade.sendQuoteRequest(_sendQuoteModel);
      //this.summaryService.postVendorQuote(_sendQuoteModel);
    }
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

  saveState = (state: { selectedRowKeys: string[], searchText: string }) => {
    delete state.selectedRowKeys;
    delete state.searchText;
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

  debug() {
    console.table(this.dataGrid.instance.getDataSource().items());
  }

  ngOnDestroy() {
    if (this.gridStateKey$) { this.gridStateKey$.complete(); }
    this.alive = false;
  }
}
