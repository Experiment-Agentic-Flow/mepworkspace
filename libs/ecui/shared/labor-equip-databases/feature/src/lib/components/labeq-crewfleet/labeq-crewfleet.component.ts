import { Component, OnInit, ViewChild, OnDestroy, Input, Output, EventEmitter, AfterViewChecked, AfterViewInit } from "@angular/core";
import { CrewMember, LabEqCrewDto, LabEqRateTableDto, LabEqRateTableMemberDto, LabEqTradeDto, LabEqType } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { Observable, Subject } from "rxjs";
import { TranslocoService, TranslocoDirective } from "@jsverse/transloco";
import {
  SnackbarService,
  TextInputLogic,
  TableValidateInputField,
  TableComponent,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
  TextInputLogicMode,
  NameSearchProvider,
  ViewColumnInfo,
  BreadcrumbItem,
  SuggestionSelection,
  AutoCompleteComponent,
  BreadcrumbComponent,
  StatusBarComponent,
  TextInputComponent
} from "@hcworkspace/ecui/ui-common";
import { FieldPath, FieldUtils, FocusHelper, FormatParse, TranslationLanguageChanged } from "@hcworkspace/ecui/utils-common";
import { DataType, SimpleColumnInfo } from '@hcworkspace/ecui/utils-common-model';
import { DropdownItem, EmptyStateData, FindState, SearchProvider } from '@hcworkspace/ecui/ui-common';
import { TradePieceListCheckBox, TradePieceListCheckBoxChange, TradePieceListSidePanelComponent } from "../../containers/tradepiecelist-sidepanel/tradepiecelist-sidepanel.component";
import { cloneDeep } from 'lodash';

@Component({
  selector: "twineworkspace-labeq-creworfleet",
  templateUrl: "./labeq-crewfleet.component.html",
  styleUrls: ["./labeq-crewfleet.component.scss"],
  imports: [TranslocoDirective, BreadcrumbComponent, TextInputComponent, AutoCompleteComponent, TableComponent, StatusBarComponent, TradePieceListSidePanelComponent]
})
export class LabEqCrewFleetComponent implements OnInit, OnDestroy, AfterViewChecked, AfterViewInit {
  private _crewOrFleet!: LabEqCrewDto;
  @Input('crewOrFleet')
  set crewOrFleet (value : LabEqCrewDto) {
    this._crewOrFleet = cloneDeep(value);
  }
  get crewOrFleet () {
    return this._crewOrFleet;
  }

  private _crews: LabEqCrewDto[] = [];
  @Input('crews')
  set crews(crews: LabEqCrewDto[]) {
    this._crews = cloneDeep(crews);
  }
  get crews() : LabEqCrewDto[] {
    return this._crews;
  }

  @Input() labEqType: LabEqType | undefined;
  @Input() tradesOrPieces: LabEqTradeDto[] = [];
  @Input() rateTables: LabEqRateTableDto[] = [];
  @Input() rateTableMembers: LabEqRateTableMemberDto[] = [];
  @Input() isCrew = false;

  @Input('breadcrumbItems') set setBreadcrumbItems(breadcrumbItems: BreadcrumbItem[]) {
    if (breadcrumbItems) {
      this.breadcrumbItems = breadcrumbItems;
    }
  }

  @Output() updateCrewFleet = new EventEmitter<LabEqCrewDto>();
  @Output() selectedRateTable = new EventEmitter<string>();
  @Output() codeUpdated = new EventEmitter<string>();
  @Output() nameUpdated = new EventEmitter<string>();

  public memberRows: LabEqCrewMemberRow[] = [];
  public selectedRow: LabEqCrewMemberRow | undefined;
  public tradeOrPieceCheckboxes: TradePieceListCheckBox[] = [];
  public tradesList: TradePieceListCheckBox[] = [];

  public columnInfos: SimpleColumnInfo[] = [];

  unsubscribe = new Subject<void>();
  featureRateTablesAndCrews = false;
  validateInputField: TableValidateInputField;
  private focusHelper = new FocusHelper();
  private translationLanguageChanged: TranslationLanguageChanged;


  translocoKeyPrefix: string;
  membersLabel: string;
  checkboxListLabel: string;
  title: string;
  findState: FindState;
  emptyStateData: EmptyStateData;
  textInputFieldNames = [FieldPath.nameof<LabEqCrewMemberRow>("quantity")];
  moreMenuItems: DropdownItem[] = [];
  breadcrumbItems: BreadcrumbItem[] = [];

  crewNameLogic: TextInputLogic = new TextInputLogic();
  crewCodeLogic: TextInputLogic = new TextInputLogic();
  rateTableLogic: TextInputLogic = new TextInputLogic();
  baseRateTableLogic: TextInputLogic = new TextInputLogic();
  rateTableSearchProvider = new NameSearchProvider();
  baseRateSearchProvider = new NameSearchProvider();
  rateTableEscapeKeyReverts = true;
  baseRateEscapeKeyReverts = true;
  selectedBaseRate = '';

  crewCodeMaxLength = LabEqCrewDto.constraints.code.maxLength;
  crewNameMaxLength = LabEqCrewDto.constraints.name.maxLength;

  public prefixCrewMembers = "CrewMembers";
  public prefixCompositeRate = "CompositeRate";
  public prefixCrewRate = "CrewRate";

  initialSortFieldName = "";

  public statusbarEntryTextGetter = (columnInfo: ViewColumnInfo) => "";

  statusbarEntries: ViewColumnInfo[] = [
    {label: "Total Crew Members", fieldName: this.prefixCrewMembers + "." + FieldPath.nameof<LabEqCrewMemberRow>("totalCrewMembers"), format: "V4:Z+", dataType: DataType.Number} as ViewColumnInfo,
    {label: "Total Composite Rate", fieldName: this.prefixCompositeRate + "." + FieldPath.nameof<LabEqCrewMemberRow>("totalCompositeRate"), format: "C2:Z+", dataType: DataType.Number} as ViewColumnInfo,
    {label: "Total Crew Rate", fieldName: this.prefixCrewRate + "." + FieldPath.nameof<LabEqCrewMemberRow>("totalCrewRate"), format: "C2:Z+", dataType: DataType.Number} as ViewColumnInfo
  ];
  // this is just temporary
  get crewOrFleetCodeAndName(): string {
    return this.crewOrFleet ? (this.crewOrFleet.code + " " + this.crewOrFleet.name) : "";
  }

  constructor(
    private readonly _snackbarService: SnackbarService,
    private translation: TranslocoService
  ) {

    this.validateInputField = new TableValidateInputField();
    this.validateInputField.testChangedValue = (item: LabEqCrewMemberRow, fieldName: string, newValue: any) => {
      return this.validateFieldChange(item, fieldName, newValue);
    };

    this.columnInfos = [];

    this.findState = new FindState(this.translation, _snackbarService);
    this.initializeFindState(this.findState);

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());

    this.statusbarEntryTextGetter = (columnInfo: ViewColumnInfo) => {
      let text = "";
      if (columnInfo) {
        const parts = columnInfo.fieldName.split(".");
        if (parts.length > 1) {
          const prefix = parts[0];
          switch (prefix) {

            case this.prefixCrewMembers: {
              let totalCrewMembers = this.getTotalCrewMembers();
              //if(totalCrewMembers) {
              text = FormatParse.getFormattedValueText(totalCrewMembers, columnInfo.format);
              //}
              break;
            }

            case this.prefixCrewRate: {
              if (this.memberRows.length > 0) {
                let totalCrewRate = this.getTotalCrewRate();
                //if(totalCrewRate) {
                text = FormatParse.getFormattedValueText(totalCrewRate, columnInfo.format);
                //}
              }
              break;
            }

            case this.prefixCompositeRate: {
              if (this.memberRows.length > 0) {
                let totalCrewMembers = this.getTotalCrewMembers();
                let totalCrewRate = this.getTotalCrewRate();
                let totalCompositeRate = totalCrewRate / totalCrewMembers;
                //if(totalCompositeRate) {
                text = FormatParse.getFormattedValueText(totalCompositeRate, columnInfo.format);
                //}
              }
              break;
            }
          }
        }
      }
      return text;
    }

  }

  getTotalCrewMembers() {
    let totalCrewMemers;
    if (this.memberRows.length > 0) {
      totalCrewMemers = this.memberRows?.map(a => a.quantity).reduce(function (a, b) {
        return a + b;
      });
    }
    return totalCrewMemers;
  }

  getTotalCrewRate() {
    let totalCrewRate;
    if (this.memberRows.length > 0) {
      totalCrewRate = this.memberRows?.map(a => a.totalMembersRate).reduce(function (a, b) {
        return a + b;
      });
    }
    return totalCrewRate;
  }

  languageChanged() {
    this.loadColumnLabels(this.columnInfos);
    this.initializeEmptyState();
    this.loadLabels();
    if (this.findState) {
      this.findState.languageChanged();
    }
  }

  initData() {
    this.memberRows = [];
    if (this.tradesOrPieces && this.crewOrFleet) {
      this.crewCodeLogic.value = this.crewOrFleet.code;
      this.crewNameLogic.value = this.crewOrFleet.name;
      this.crewOrFleet?.crewMembers?.forEach(member => {
        let tradeExists = this.tradesOrPieces.find(t => t.id === member.tradeId);
        if (tradeExists) {
          const memberRow = new LabEqCrewMemberRow(member, this.tradesOrPieces, this.rateTableMembers, this.selectedBaseRate);
          this.memberRows.push(memberRow);
        }
      });

      this.tradeOrPieceCheckboxes = this.tradesOrPieces.map(trade => new TradePieceListCheckBox(trade, this.memberRows.some(m => m.tradeId === trade.id)));
      this.tradesList = this.tradeOrPieceCheckboxes;
    }

    this.crewCodeLogic.validatorBlur = () => this.validateCrewCodeBlur();
    this.crewCodeLogic.validatorKey = () => this.validateCrewCodeKey();

    this.crewNameLogic.validatorBlur = () => this.validateCrewName();
    this.crewNameLogic.validatorKey = () => this.validateCrewName();
  }

  validateFieldChange(row: LabEqCrewMemberRow, fieldName: string, newValue: string): { errorCode: string, errorArgs: object } {
    const value = newValue.trim();
    const error = { errorCode: "", errorArgs: {} };
    const quantity = FormatParse.parseFloatFromFormat(value, "N", true);
    if (isNaN(quantity)) {
      error.errorCode = "fieldMustBeNumeric";
    }

    return error;
  }

  validateCrewCodeBlur(): boolean {
    if (this.crewCodeLogic.hasValue) {
      if (this.crewCodeLogic.value.length > this.crewCodeMaxLength) {
        this.crewCodeLogic.errorCode = "fieldMustBeFewerChars";
        this.crewCodeLogic.errorArgs = { maxLength: this.crewCodeMaxLength };
        return false;
      }

      if (this.crews && this.crewCodeLogic.dirty) {
        const name = this.crewCodeLogic.value.trim();
        const lower = FieldUtils.toLocaleLowerCase(name);
        let newName = true;
        if (this.crewOrFleet && this.crewOrFleet.code && FieldUtils.sameLocaleLowerCase(this.crewOrFleet.code.trim(), lower)) {
          newName = false;
        }
        if (
          this.crews.some(p => FieldUtils.sameLocaleLowerCase(p.code.trim(), lower) && newName)
        ) {
          this.crewCodeLogic.errorCode = "codeAlreadyExists2";
          return false;
        }
      }
    } else {
      this.crewCodeLogic.errorCode = "fieldIsRequired";
      return false;
    }
    this.crewCodeLogic.errorCode = "";
    return true;
  }

  validateCrewCodeKey(): boolean {
    if (this.crewCodeLogic.hasValue) {
      if (this.crewCodeLogic.value.length > this.crewCodeMaxLength) {
        this.crewCodeLogic.errorCode = "fieldMustBeFewerChars";
        this.crewCodeLogic.errorArgs = { maxLength: this.crewCodeMaxLength };
        return false;
      }
      this.crewCodeLogic.errorCode = "";
      return true;
    }
  }

  validateCrewName(): boolean {
    if (this.crewNameLogic.hasValue) {
      if (this.crewNameLogic.value.length > this.crewNameMaxLength) {
        this.crewNameLogic.errorCode = "fieldMustBeFewerChars";
        this.crewNameLogic.errorArgs = { maxLength: this.crewNameMaxLength };
        return false;
      }
      this.crewNameLogic.errorCode = "";
      return true;
    }
  }

  ngOnInit(): void {
    // labEqType is an @input, so we have to wait for ngOnInit() to initialize labels and such
    this.translocoKeyPrefix = "labEqCrewFleet." + (this.labEqType === LabEqType.Equipment ? "equipment." : "labor.");
    this.loadLabels();
    this.initializeEmptyState();
    this.columnInfos = this.createTableColumnInfos();
    this.initialSortFieldName = this.columnInfos[2].fieldName;

    this.initData();

    this.rateTableSearchProvider.setItems(this.rateTables);
    this.rateTableSearchProvider.reloadSuggestions();
  }

  onRateTableSelected(selectedRateTable: SuggestionSelection) {
    this.baseRateTableLogic.value = '';
    this.selectedBaseRate = '';
    this.initData();
    let value = selectedRateTable.suggestion.getValue();
    this.selectedRateTable.emit(value?.id);
    this.loadBaseRateColumnValue(value);
  }

  loadBaseRateColumnValue(values) {
    let baseRateColumn = values?.baseRateColumns;
    if (baseRateColumn) {
      this.baseRateSearchProvider?.setItems(baseRateColumn);
      this.baseRateSearchProvider.reloadSuggestions();
    }
  }

  onBaseRateColumnSelected(selectedBaseRateColumn: SuggestionSelection) {
    let value = selectedBaseRateColumn.suggestion.getValue();
    this.selectedBaseRate = value?.id;
    this.initData();
  }

  onRateTableLogicEntered() {
    this.selectedBaseRate = '';
    this.rateTableLogic.errorCode = "";
    let value;
    if (this.rateTableLogic.hasValue) {
      value = this.baseRateSearchProvider.getEnteredValue(this.rateTableLogic.value);
      if (!value) {
        this.rateTableLogic.errorCode = "noMatchesFound";
      }
    }
    if (!this.rateTableLogic.errorCode) {
      this.selectedRateTable.emit(value?.id);
      this.loadBaseRateColumnValue(value);
    }
  }

  onCrewCodeChanged() {
    if (!this.crewCodeLogic.hasError) {
      this.codeUpdated.emit(this.crewCodeLogic.value);
    }
  }

  onCrewNameChanged() {
    if (!this.crewNameLogic.hasError) {
      this.nameUpdated.emit(this.crewNameLogic.value);
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
    this.translationLanguageChanged.destroy();
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }

  ngAfterViewInit() {
  }

  invokeCommandOnRow(event: { row: LabEqCrewMemberRow, menuItem: string }) {
    // nothing to do
  }

  onTradeOrPieceChecked(change: TradePieceListCheckBoxChange) {
    if (change.isChecked) {
      this.addTradeOrPiece(change.id);
    } else {
      this.removeTradeOrPiece(change.id);
    }
    this.initData();
  }

  onTableKey(event: KeyboardEvent) {
    if (event.ctrlKey && event.key === "f") {
      this.findState.setFocusToTextInput("-");

      event.stopPropagation();
      event.preventDefault();
    }
  }

  onTableKeyUp(event: KeyboardEvent) {
    this.onTableKey(event);
  }

  onTableKeyDown(event: KeyboardEvent) {
    this.onTableKey(event);
  }

  onRowClick(event: { row: LabEqCrewMemberRow, textInputFieldName: string }) {
    this.selectedRow = event.row;
  }

  onRowDoubleClick(event: { row: LabEqCrewMemberRow }) {
    this.selectedRow = event.row;
  }

  onNonRowClick() {
    this.selectedRow = undefined;
  }

  addTradeOrPiece(tradeId: string) {
    let selectedIndex;
    const member = new CrewMember();
    member.tradeId = tradeId;
    member.quantity = 0;

    let newLabEqCrewMemberRow = new LabEqCrewMemberRow(member, this.tradesOrPieces, this.rateTableMembers, this.selectedBaseRate);

    if (this.selectedRow) {
      selectedIndex = this.memberRows.findIndex(member => member.tradeId === this.selectedRow.tradeId);
    }

    if (selectedIndex > -1) {
      this.memberRows.splice(selectedIndex, 0, newLabEqCrewMemberRow);
    } else {
      this.memberRows.push(newLabEqCrewMemberRow);
    }

    // unless we support drag-reorder, there is no reason to not sort these rows
    this.memberRows.sort((a,b) => {
      let cmp = 0;
      let aTrade = this.tradesOrPieces.find(elem => elem.id === a.tradeId);
      let bTrade = this.tradesOrPieces.find(elem => elem.id === b.tradeId);

      if (aTrade && bTrade) {
        cmp = FieldUtils.compareStrings(aTrade.code, bTrade.code);
      }

      return cmp;
    });

    let quantityElementId = TableComponent.getTextInputId(newLabEqCrewMemberRow.id, 0);
    this.selectedRow = newLabEqCrewMemberRow;

    this.focusHelper.requestFocusOnId(quantityElementId);

    this.crewOrFleet.crewMembers = this.memberRows.map(mr => mr.member);
    this.updateCrewFleet.emit(this.crewOrFleet);
  }


  showSnackbar(
    message: string,
    messageType: SnackbarEntryMessageType,
    actionType = SnackbarEntryActionType.None,
    data?: any,
    action?: any
  ) {
    if (data && actionType !== SnackbarEntryActionType.None) {
      this._snackbarService.show("labeqdbs", messageType, message, actionType, (data) => action(data), data);
    } else {
      this._snackbarService.show("labeqdbs", messageType, message, actionType);
    }
  }

  removeTradeOrPiece(tradeId: string) {
    const row = this.memberRows.find(row => row.tradeId === tradeId)
    this.removeItemRow(row);
    this.crewOrFleet.crewMembers = [];
    this.memberRows.forEach(row => {
      this.crewOrFleet.crewMembers.push(row.member);
    });

    this.updateCrewFleet.emit(this.crewOrFleet);
  }

  removeItemRow(item: LabEqCrewMemberRow) {
    let index = this.memberRows.indexOf(item);

    this.memberRows.remove(item);
    if (index >= this.memberRows.length) {
      index = this.memberRows.length - 1;
    }

    this.selectedRow = undefined;
    if (index >= 0) {
      this.selectedRow = this.memberRows[index];
    }
  }

  onTextEditChanged(event: { row: LabEqCrewMemberRow, fieldName: string, newValue: string }) {
    const row = event.row;
    const fieldName = event.fieldName;
    const newValue = event.newValue.trim();
    const quantity = FormatParse.parseFloatFromFormat(newValue, "N", true);
    if ( ! isNaN(quantity) && quantity != row.quantity) {
      row.quantity = quantity;
      row.totalMembersRate = row.quantity * row.memberRate;
      this.crewOrFleet.crewMembers = this.memberRows.map(mr => mr.member);
      this.updateCrewFleet.emit(this.crewOrFleet);
    }
  }

  initializeEmptyState() {
    let prefix = this.translocoKeyPrefix ?? "";
    this.emptyStateData = new EmptyStateData();
    this.emptyStateData.icon = "empty-variable-member.svg";
    this.emptyStateData.title = this.translation.translate(prefix + "emptyStateNoRowsTitle");
    this.emptyStateData.innerText = this.translation.translate(prefix + "emptyStateNoRowsText");
  }

  loadLabels() {
    let prefix = this.translocoKeyPrefix ?? "";
    this.title = this.translation.translate(prefix + "title");
    this.membersLabel = this.translation.translate(prefix + "membersLabel");
    this.checkboxListLabel = this.translation.translate(prefix + "checkboxListLabel");
  }

  initializeFindState(findState: FindState) {
    findState.getRowCount = () => {
      return this.memberRows.length;
    };

    findState.getColumnCount = () => {
      // we select only rows, not cells
      return 1;
    };

    findState.getFindStartAt = () => {
      if (!this.selectedRow) {
        return undefined;
      }

      const selectedItem = this.memberRows.find(item => item === this.selectedRow);
      const rowIndex = selectedItem ? this.memberRows.indexOf(selectedItem) : 0;
      return { rowIndex: rowIndex, columnIndex: 0 };
    };

    findState.getCellTextAt = (rowIndex: number, columnIndex: number) => {
      let text = "";
      this.columnInfos.forEach(ci => text += this.memberRows[rowIndex][ci.fieldName] + "\n");

      return text;
    };

    findState.textWasFound = (rowIndex: number, columnIndex: number) => {
      this.selectedRow = this.memberRows[rowIndex];
      //this.refreshMoreMenuItems();
    };
  }

  loadColumnLabels(columnInfos: SimpleColumnInfo[]) {
    let prefix = this.translocoKeyPrefix ?? "";
    columnInfos.forEach(ci => {
      const key = prefix + "fieldNames." + ci.fieldName;
      ci.fieldDisplayName = this.translation.translate(key);
      ci.label = ci.fieldDisplayName;
    });
  }

  createTableColumnInfos(): SimpleColumnInfo[] {
    const columnInfos: SimpleColumnInfo[] = [];
    columnInfos.push(this.createColumnInfo(FieldPath.nameof<LabEqCrewMemberRow>("quantity"), "", 20, DataType.Number));
    columnInfos.push(this.createColumnInfo(FieldPath.nameof<LabEqCrewMemberRow>("code"), "", 20, DataType.String));
    columnInfos.push(this.createColumnInfo(FieldPath.nameof<LabEqCrewMemberRow>("name"), "", 30, DataType.String));
    columnInfos.push(this.createColumnInfo(FieldPath.nameof<LabEqCrewMemberRow>("memberRate"), "", 20, DataType.Number, "C2"));
    columnInfos.push(this.createColumnInfo(FieldPath.nameof<LabEqCrewMemberRow>("totalMembersRate"), "", 30, DataType.Number, "C2"));

    this.loadColumnLabels(columnInfos);
    return columnInfos;
  }

  private createColumnInfo(
    fieldName: string,
    label: string,
    width: number,
    dataType: DataType,
    format?: string,
    maxLength?: number): SimpleColumnInfo {
    const align = dataType === DataType.Number ? "right" : "left";
    const columnInfo = new SimpleColumnInfo(fieldName, label, dataType, width, align, format);

    columnInfo.label = label;
    columnInfo.maxLengthOrValue = maxLength;
    return columnInfo;
  }

  get breadCrumb() {
    return this.breadcrumbItems;
  }

}

// this is a view  model for rows in the labeq crew member rows
export class LabEqCrewMemberRow {
  public id: string; // this id is only used for HTML element uniquness, it is not a record id
  public _code: string;
  public _name: string;
  public memberRate: number = 0;
  public totalMembersRate: number = 0;


  public totalCrewMembers: Number = 0;
  public totalCompositeRate: Number = 0;
  public totalCrewRate: Number = 0;

  quantityLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);

  constructor(public member: CrewMember, public trades: LabEqTradeDto[], public rateTableMembers?: LabEqRateTableMemberDto[], public selectedBaseRate?: string) {
    this.id = FieldUtils.createGuidString();

    let trade = this.tradeById(member.tradeId);
    this._code = trade.code;
    this._name = trade.name;
    this.member = {...member};

    if (this.rateTableMembers && trade && this.selectedBaseRate) {
      let rateTableMember = this.rateTableMembers.find(rtm => rtm.tradeId === member.tradeId);
      let memberBaseRate = rateTableMember?.memberBaseRates?.find(mb => mb.baseRateColumnId === this.selectedBaseRate);
      this.memberRate = memberBaseRate?.totalRate;
      this.totalMembersRate = member.quantity * this.memberRate;
    }
  }

  private tradeById(id: string): { id: string, code: string, name: string } {
    return this.trades.find(t => t.id == id) ?? {id: id, code: "", name: ""};
  }

  // private tradeByCode(code: string): { id: string, code: string, name: string } {
  //   return this.trades.find(t => t.code == code) ?? { id: "", code: code, name: ""};
  // }

  get code(): string {
    return this._code ?? "";
  }
  // set code(value: string) {
  //   const trade = this.tradeByCode(value);
  //   this._code = value;
  //   this._name = trade.name;
  //   this.member.tradeId = trade.id;
  // }

  get quantity(): number {
    return this.member.quantity;
  }
  set quantity(value: number) {
    this.member = {...this.member};
    this.member.quantity = value;
  }

  get name(): string {
    return this._name;
  }
  get tradeId(): string {
    return this.member.tradeId;
  }

}