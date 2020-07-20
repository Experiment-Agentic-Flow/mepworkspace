import { TakeoffSummaryModel } from './../../models/takeoff-summary.model';
import { Component, ViewChild, OnDestroy } from "@angular/core";
import { formatDate, getCurrencySymbol, formatNumber } from "@angular/common";
import { SummaryFacade } from "../../+state/summary.facade";
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { PricedItem } from "../../models/priced-item.model";
import { map, distinctUntilChanged, take, takeWhile, filter, delayWhen } from "rxjs/operators";
import { Observable, combineLatest, BehaviorSubject, of } from "rxjs";
import { PricedItemsOrderService, ItemTypeOrder } from "../../services/priced-items-order.service";
import { PricedItemViewModel } from "./priced-item.view-model";
import { DxDataGridComponent } from "devextreme-angular";
import { StateService } from "../../application-services/state.service";
import { PriceUpdateStatus } from "../../models/price-update-status.enum";
import { watch } from "rxjs-watcher";
import { VendorView, VendorModel } from "../../models/vendor.model";
import { MantaEmailRequestModel, SendQuoteComponent } from "@hcworkspace/share";
import SelectBox from "devextreme/ui/select_box";
// Jquery import to call $ selector for DevExtreme hack
import * as $ from 'jquery';
import * as _ from 'lodash';
import { TranslocoService } from '@ngneat/transloco';
import { DxoExportComponent } from 'devextreme-angular/ui/nested';
import { CompanySettings, Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';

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

const emptySendQuoteModel: MantaEmailRequestModel = {
  subject: null,
  fromName: null,
  fromAddress: null,
  vendors: [
    {
      vendorName: "",
      vendorEmail: ""
    }
  ],
  //documentType: "excel",
  textContent: null,
  htmlContent: null,
  estimateName: null,
  tenantName: null,
  summaryView: null,
  attachments: [],
  id: null,
  estimateId: null,//this is the loosely defined value that end user can provide
  dueDate: null, //estimate due date
  estimate: null,
  drawings: [],
  //attachedFiles: []
};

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
    { name: this.translocoService.translate('summary.grouping.drawing'), dataField: 'drawingName' },
    { name: this.translocoService.translate('summary.grouping.system'), dataField: 'system' },
    { name: this.translocoService.translate('summary.grouping.material'), dataField: 'material' },
    { name: this.translocoService.translate('summary.grouping.itemType'), dataField: 'itemType' },
    { name: this.translocoService.translate('summary.grouping.manufacturer'), dataField: 'manufacturer' },
    { name: this.translocoService.translate('summary.grouping.vendor'), dataField: 'vendor' },
    { name: this.translocoService.translate('summary.grouping.quote'), dataField: 'sendQuoteModelSubject' }
  ];;

  vendors$ = this.summaryFacade.vendors$;
  vendorList: VendorView[];
  alive = true;
  public totalLaborHours$: Observable<number>;
  public totalMaterialCost$: Observable<number>;
  public gridStateKey$: BehaviorSubject<string> = new BehaviorSubject(null);

  public dataSource$: Observable<DataSource>;
  public pickedGroups$ = new BehaviorSubject([]);

  vendorQuoteCount$: Observable<number>;

  public expandedGroups: string[][] = [];
  public applyFilterWhen: any = { key: 'auto', name: 'Immediately' };
  public currentFilter = null;
  public currentDate = Date.now();

  private readonly keyFieldName = 'id';

  currency$ = this.stateService.currency$;
  currencySymbol$: Observable<string>;
  countryCode: string;
  missingInformationFilterApplied: boolean;

  isUKLicense = false;
  isEUContent = false;

  takeoffSummaryModel: TakeoffSummaryModel;
  selectedPricedItems = new Array<PricedItem>();
  isExportButtonEnabled = false;

  companySettings: CompanySettings;

  isCHLicense$: Observable<boolean> = this.stateService.isCHLicense$;
  isEUContent$: Observable<boolean> = this.stateService.isEUContent$;

  @ViewChild('pricedItemsGrid', { static: false }) dataGrid: DxDataGridComponent;
  @ViewChild('sendQuote', { static: false }) sendQuoteComponent: SendQuoteComponent;
  private vendorQuoteList: Set<string> = new Set();

  get selectedPricedItems$() {
    return this.summaryFacade.selectedPricedItemIds$.pipe(distinctUntilChanged());
  }

  get allowEditing$(): Observable<boolean> {
    return this.pickedGroups$.pipe(takeWhile(() => this.alive),
      map(groups => groups.length === 0 || (groups.length === 1 && groups[0] === "sendQuoteModelSubject")));
  }

  get isEditableClass$(): Observable<string> {
    return this.allowEditing$.pipe(map(allowEditing => allowEditing === true ? 'editable-cell' : ''));
  }

  private isUpdating$ = new BehaviorSubject(false);

  constructor(
    private summaryFacade: SummaryFacade,
    private stateService: StateService,
    private itemTypeOrderService: PricedItemsOrderService,
    private translocoService: TranslocoService,
    private appSettingsFacade: ApplicationSettingsFacade) {

    this.showBusy$ = combineLatest([
      this.summaryFacade.summaryLoaded$,
      this.summaryFacade.priceUpdateStatus$,
      this.stateService.isLuckinsPriceUpdatePending$
    ]).pipe(map(([loaded, bdsPriceUpdateStatus, isLuckinsPriceUpdatePending]) =>
      bdsPriceUpdateStatus === PriceUpdateStatus.Pending || isLuckinsPriceUpdatePending || !loaded)
    );

    this.sendQuoteModel = _.cloneDeep(emptySendQuoteModel);

    this.stateService.sessionToken$.pipe(takeWhile(() => this.alive)).subscribe(x => {
      emptySendQuoteModel.fromName = x.name;
      emptySendQuoteModel.fromAddress = x.email;
    });

    this.stateService.userId$.pipe(takeWhile(() => this.alive),
      map(userId => `priced-items-grid-user-state-${userId}`)).subscribe(this.gridStateKey$);

    this.pickedGroups$.pipe(takeWhile(() => this.alive)).subscribe(columns => {
      if (!this.dataGrid || !this.dataGrid.instance) { return; }
      if (columns[0] === "sendQuoteModelSubject") {
        this.applyMissingQuoteRequestFilter();
      }
      else {
        this.clearFilter();//remove the suppress of non quote request records
      }
      this.dataGrid.instance.clearGrouping();

      for (let i = 0; i < columns.length; i++) {
        this.dataGrid.instance.columnOption(columns[i], 'groupIndex', i);
      }
    });

    this.totalLaborHours$ = this.summaryFacade.totalLaborHours$;

    this.totalMaterialCost$ = this.summaryFacade.totalMaterialCosts$;

    this.summaryFacade.pricedItems$.subscribe(itemList => {
      itemList.forEach(item => {
        if (item.vendorQuotes) {
          item.vendorQuotes.forEach(vendorQuote => {
            this.vendorQuoteList.add(vendorQuote.subject);
          })
        }
      });
      let vendorQuoteText = this.translocoService.translateObject('summary.sendQuote.vendorQuote');
      emptySendQuoteModel.subject = vendorQuoteText + " " + (this.vendorQuoteList.size + 1);
    });

    this.dataSource$ = combineLatest([this.summaryFacade.pricedItems$, this.pickedGroups$]).pipe(
      //TODO believe we can retire this delayWhen w/the tuned save and get summary routines in takeoff service
      delayWhen(() => this.isUpdating$.pipe(filter(inProgress => !inProgress))),
      watch('pricedItems Grid Datasource', 500),
      map(([items, groups]) => {
        const rolledUpItems = this.itemRollUp(items, 'fittingId', 'size', ...groups);
        return new DataSource({
          store: new ArrayStore({
            data: rolledUpItems,
            key: this.keyFieldName,
            onUpdating: (key, update) => this.dataSourceUpdating(update, rolledUpItems.find(x => x.id === key)),
            onUpdated: (key, update) => this.dataSourceUpdated(items)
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

      this.appSettingsFacade.companySettings$.pipe(take(1)).subscribe((companySettings) => {
        this.companySettings = companySettings;       
      });

    this.spySelectedPricedItems();
  }

  ngOnInit() {
    this.currencySymbol$ = this.currency$.pipe(
      take(1),
      map(data => {
        return getCurrencySymbol(data.toString(), "narrow");
      }
      ));

    this.stateService.isUKLicense$.pipe(take(1)).subscribe(isUKLicense => {
      if (isUKLicense) {
        this.isUKLicense = true;
        this.countryCode = "en-GB";
      } else {
        this.countryCode = "en-US";
      }
    });

    this.stateService.isEUContent$.pipe(take(1)).subscribe(result => {
      this.isEUContent = result;

      if(this.isEUContent) {
        //price update routine for EU content
        this.checkForLuckinsPriceUpdate();
        this.saveSummaryOnLuckinsPriceUpdateSuccess();

        this.groupPickerOptions = this.groupPickerOptions.filter(item => item.dataField !== 'material');
      }
    });

    this.stateService.isCHLicense$.pipe(take(1)).subscribe(isCHLicense => {
      if(isCHLicense) {
        this.groupPickerOptions = this.groupPickerOptions.filter(item => item.dataField !== 'itemType');
      }
    });
  }

  dataSourceUpdated(items){
    const hasItemsMissingInformation = items.filter(item => item.netPrice === 0  || item.laborHours === 0).length > 0;

    if (!hasItemsMissingInformation && this.missingInformationFilterApplied) {
      this.clearFilter();
    }
  }

  dataSourceUpdating(update, pricedItem: PricedItemViewModel) {
    this.isUpdating$.next(true);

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
    this.summaryFacade.saveSummary();

    this.isUpdating$.next(false);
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
    e.fileName = `${this.translocoService.translateObject('summary.grid.pricedItems')} ${formatDate(new Date(), 'yyyy-MM-dd-HH-mm', 'en')}`;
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

  onCellPrepared(e) {
    if (e.rowType === "group") { // Set group vendor dropdown
      if (e.column && !e.column.command && e.column.dataField == "vendor"
        && this.pickedGroups$.value.length === 1 && this.pickedGroups$.value[0] === "sendQuoteModelSubject") {// This line only allows this to show when grouped by vendorquote

        let dropdownHolder = $("<div>", { "class": "raa" });
        let rowKeysSetVendor = [];

        new SelectBox(dropdownHolder, {
          placeholder: "Enter or Select",
          acceptCustomValue: true,
          dataSource: this.vendorList,
          displayExpr: "vendor",
          valueExpr: "vendor",
          onCustomItemCreating: function (args) {
            const newItem: VendorView = { vendor: args.text };
            this.vendorList.unshift(newItem);//application state has the new value, but updating client was found to be
            //no wait time/latency to make instantly available
            return newItem;
          }.bind(this),
          onValueChanged: function (args) {
            if (e.row.data.items) { //means vendor change happened when grid rows were uncollapsed/expanded
              e.row.data.items.forEach(el => {
                rowKeysSetVendor.push(el.id);
              });
            }
            else if (e.row.data.collapsedItems) { //means vendor change happened when grid rows were collapsed
              e.row.data.collapsedItems.forEach(el => {
                rowKeysSetVendor.push(el.id);
              });
            }
            this.summaryFacade.updatePricedItemVendor(rowKeysSetVendor, args.value);
            this.summaryFacade.saveSummary();
          }.bind(this)
        });
        $(e.cellElement).append(dropdownHolder);
      }
    }
  }

  // TODO: HON-4196 change logic and return values. FYI there are unit tests stubbed-out for this method.
  getPricePerValue = (rowData) => {
    if ( this.companySettings.region === Discriminator.UK || this.companySettings.region === Discriminator.CH ) {
      if ( this.companySettings.industry === DiscriminatorIndustry.Mechanical || this.companySettings.industry === DiscriminatorIndustry.Electrical ) {
        return "";
      }
    }
    
    if ( this.companySettings.region === Discriminator.US || this.companySettings.region === Discriminator.CA  ) {
      if ( this.companySettings.industry === DiscriminatorIndustry.Mechanical ) {
        return "";
      }
      else if ( this.companySettings.industry === DiscriminatorIndustry.Electrical ) {
        return "";
      }
    }
  }

  getGroupedColumns(gridComponent) {
    var colCount = 0, colNames = [];
    for (let i = 0; i < gridComponent.columnCount(); i++) {
      if (gridComponent.columnOption(i, "groupIndex") > -1) {
        colCount++;
        colNames.push(gridComponent.columnOption(i, "dataField"));
      }
    }
    return colNames;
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
    const res = cell.column.dataField === 'price' && cell.data.isPriceChanged
      //in case price was changed and if there is a UK license, return isLuckinsPriceUpdateSuccess$ else return (status === PriceUpdateStatus.Success)
      ? (this.isEUContent ? this.stateService.isLuckinsPriceUpdateSuccess$
        : this.summaryFacade.priceUpdateStatus$.pipe(map(status => status === PriceUpdateStatus.Success))
      )
      //the price was not changed so return false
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
          if (options.gridCell.data.price === 0) {
            options.value = undefined;
          };
          options.numberFormat = '0.000';
          break;

        case 'laborHours':
        case 'totalLabor':
          options.numberFormat = '#,##0.000'
          break;

        case 'quantity':
        case 'price':
        case 'netPrice':
        case 'totalPrice':
          options.numberFormat = '#,##0.00'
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
    this.missingInformationFilterApplied = true;
  }

  applyMissingQuoteRequestFilter() {
    this.currentFilter = [
      ['!', ['sendQuoteModelSubject', '=', null]]
    ];
    this.dataGrid.instance.filter(this.currentFilter);
  }

  applyPricingUpdate() {
    if (this.isEUContent) {
      this.stateService.applyPriceUpdateForLuckinsItems();
    } else {
      this.summaryFacade.applyPricingUpdate();
    }
  }

  clearFilter() {
    this.currentFilter = null;
    this.dataGrid.instance.clearFilter();
    this.missingInformationFilterApplied = false;
  }

  showSendGroupPanel() {
    if (!this.showSendQuote) {
      this.sendQuoteModel = _.cloneDeep(emptySendQuoteModel);
      this.showSendQuote = true;
      this.sendQuoteComponent.startEditSubject();
    }
  }

  closeSendQuotePanel() {
    this.showSendQuote = false;
  }

  onSendQuotePanel(sendQuoteModel: MantaEmailRequestModel) {
    sendQuoteModel.summaryView = this.takeoffSummaryModel;
    this.summaryFacade.sendQuoteRequest(sendQuoteModel);
    // Maybe we should listen to success and add a spinner?
    this.closeSendQuotePanel();

    this.sendQuoteComponent.submitQuoteForm.resetForm(); // Reset validation on the form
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
      const gridState = JSON.parse(localStorage.getItem(this.gridStateKey$.value));
     
      let pricePerAlreadyExists = false;
      //Reset the grid to default layout if the first time opened since pricePer column was added.
      //Otherwise, the column will appear at the end of the row.
      gridState.columns.forEach(column => {
        if(column.name === "pricePer"){
          pricePerAlreadyExists = true;
        }
      });

      if (!pricePerAlreadyExists){
        return null;
      }
     
      return gridState;
    }
    catch
    {
      return undefined;
    }
  }

  debug() {
    console.table(this.dataGrid.instance.getDataSource().items());
  }

  spySelectedPricedItems() {
    this.summaryFacade.selectedPricedItems$.pipe(
      watch('selectedPricedItems', 500),
      takeWhile(() => this.alive)).subscribe(pi => {
        if (pi) {
          this.takeoffSummaryModel = pi;
          this.selectedPricedItems = pi.pricedItems;
        }
        else {
          this.takeoffSummaryModel = new TakeoffSummaryModel();
          this.selectedPricedItems = new Array<PricedItem>();
        }
      });
  }

  checkForLuckinsPriceUpdate() {
    combineLatest([this.summaryFacade.summary$, this.stateService.isLuckinsPriceUpdateUndefined$])
      .pipe(filter(([summary, isLuckinsPriceUpdateUndefined]) => summary != null && isLuckinsPriceUpdateUndefined))
      .pipe(take(1))
      .subscribe(() => {
        this.stateService.luckinsCheckForPriceUpdate();
      });
  }

  saveSummaryOnLuckinsPriceUpdateSuccess() {
    this.stateService.isLuckinsPriceUpdateSuccess$
      .pipe(filter(isLuckinsPriceUpdateSuccess => isLuckinsPriceUpdateSuccess))
      .pipe(take(1))
      .subscribe(() => {
        //save summary and refresh page in one action
        this.summaryFacade.saveAndRefreshPage();
      });
  }

  ngOnDestroy() {
    if (this.gridStateKey$) { this.gridStateKey$.complete(); }
    this.alive = false;

    if (this.isEUContent) {
      this.stateService.luckinsCancelCheckForPriceUpdate();
    }
  }
}
