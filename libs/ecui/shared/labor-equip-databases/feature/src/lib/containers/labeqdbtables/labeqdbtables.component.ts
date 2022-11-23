import { Component, OnInit, ViewChild, OnDestroy, ElementRef, Input, AfterViewInit, AfterViewChecked } from '@angular/core';
import { LabEqBlendedRateTableDto, LabEqCrewDto, LabEqDbDto, LabEqDbsFacade, LabEqRateTableDto, LabEqTradeDto, /*, LabEqTradesFacade*/ 
LabEqTradesFacade,
LabEqType,
MockLabEqCrewDto} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { Subject, Subscription } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import {
  SidePanelComponent,
  BsSimpleModalComponent,
  SnackbarService,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
  BreadcrumbItem,
  TrackableChangeUpdate,
  BsComponentModalComponent,
  TextInputLogic,
  MoreKeys,
  TableComponent,
  FindState,
  DropdownItem,
  TableValidateInputField,
  EmptyStateData,
} from "@hcworkspace/ecui/ui-common"
import { DataType, FieldPath, FieldUtils, FocusHelper, SimpleColumnInfo, TranslationLanguageChanged } from "@hcworkspace/ecui/utils-common";
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { NavigationFacade } from '@hcworkspace/shared/application/shell/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ActivatedRoute, Router } from '@angular/router';
import { LabEqItemRow, LabEqItem } from "../labeqdb/labeqitemrow";
import { BreadcrumbAction } from "@hcworkspace/ecui/shared/estimates/feature";
import { UserAppSettingManager, UserAppSettingsLabEqDb, UserDataModelValue } from "@hcworkspace/ecui/shared/components";

@Component({
  selector: "twineworkspace-labeqdb-tables",
  templateUrl: "./labeqdbtables.component.html",
  styleUrls: ["./labeqdbtables.component.scss"]
})
export class LabEqDbTablesComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild("newRecordModal") newRecordModal: BsComponentModalComponent;
  
  unsubscribe? = new Subject<void>();
  featureRateTablesAndCrews = false;
  databaseId: string; //the labor "database" all these tables live in
  tableIdForCreateOrEditDialog: string;
  dialogMode: "create" | "edit" = "create";
  showCodeFieldForNew = true;
  codeMaxLength = 40;
  nameMaxLength = 80;
  codeLabel: string;
  nameLabel: string;
  lastModifiedLabel: string;
  validateInputField: TableValidateInputField;
  private focusHelper = new FocusHelper();
  private translationLanguageChanged: TranslationLanguageChanged;
  private userSettings = {} as UserAppSettingsLabEqDb;
  private userSettingsKey = FieldPath.nameof<UserDataModelValue>("labEqDbTables");
  private ngUnsubscrbe = new Subject();
  public tables: LabEqDbTableDefinition[] = [];
  public displayedTables: LabEqDbTableDefinition[] = [];
  // public tableRateTables: LabEqDbTableDefinition;
  // public tableTrades: LabEqDbTableDefinition;
  // public tableCrews: LabEqDbTableDefinition;
  // public tableBlends: LabEqDbTableDefinition;
  public breadcrumbItems: BreadcrumbItem[];
  public databaseNameLogic = new TextInputLogic();
  public existingOtherLabEqDbNames: string[] = ["hello"];
  public isNewLabEqDb = false;
  public isDatabaseTable = false;
  public showHeaderCard = false;
  
  public labEqType = LabEqType.Labor;
  public labEqDbDto: LabEqDbDto = { } as LabEqDbDto;
  public tableDivObserver;
  
  // The tables that can be displayed in this page
  initTables() {
    this.tables.push(new LabEqDbTableDefinition(TableId.trades, this.createTableColumnInfos(TableId.trades), this.translation, this._snackbarService));
    this.tables.push(new LabEqDbTableDefinition(TableId.rateTables, this.createTableColumnInfos(TableId.rateTables), this.translation, this._snackbarService));
    this.tables.push(new LabEqDbTableDefinition(TableId.crews, this.createTableColumnInfos(TableId.crews), this.translation, this._snackbarService));
    this.tables.push(new LabEqDbTableDefinition(TableId.blends, this.createTableColumnInfos(TableId.blends), this.translation, this._snackbarService));
    this.tables.push(new LabEqDbTableDefinition(TableId.databases, this.createTableColumnInfos(TableId.databases), this.translation, this._snackbarService));
  }

  constructor(
    public labEqDbsFacade: LabEqDbsFacade,
    public labEqTradesFacade: LabEqTradesFacade,
    private readonly _snackbarService: SnackbarService,
    private navigationFacade: NavigationFacade,
    private translation: TranslocoService,
    private userAppSettingManager: UserAppSettingManager,    
    private licenseFacade: LicenseFacade,
    private route: ActivatedRoute,
    private readonly router: Router)
  {
    // do this first
    if (this.licenseFacade) {
      this.licenseFacade.flagsLoaded$.pipe(takeUntil(this.unsubscribe)).subscribe(flagLoaded => {
        this.licenseFacade.featureFlagData$.pipe(takeUntil(this.unsubscribe)).subscribe(data => {
          if (flagLoaded && data != undefined) {
            this.featureRateTablesAndCrews = data.Twine_LaborRate ?? false;
          }
        });
      });
    }

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());

    this.initTables();

    this.validateInputField = new TableValidateInputField();
    this.validateInputField.testChangedValue = (item: LabEqItemRow, fieldName: string, newValue: any) => { return this.validateFieldChange(item, fieldName, newValue);};

    this.languageChanged();

    this.loadUserSettings();
  }

  ngAfterViewInit() {
    //console.log("lifecycle hook called: ngAfterViewInit");
  
    this.tables.forEach(table => {
      if (table.isVisible) {
        table.containerDiv = document.getElementById(table.containerDivId);
        if (table.containerDiv) {
          const height = table.containerDiv.style.height;
          this.tableDivObserver.observe(table.containerDiv);
        }
      }
      });
  }

  ngOnInit() {
    //console.log("lifecycle hook called: ngOnInit");
  
    this.labEqDbsFacade.createdId$.pipe(takeUntil(this.unsubscribe)).subscribe((createdId) => {
        if (createdId) {
            let id = createdId ? createdId.toString() : undefined; // not sure why createdId can be a number, but .toString() solves the problem
            this.labEqItemCreationSuccess(TableId.databases, id); 
        }
      });

    // this.labEqDbsFacade.getCreated$.pipe(takeUntil(this.unsubscribe)).subscribe(result => {
    //   // just curious
    //   if (result) {
    //     let breakpoint = 0;
    //   }
    // });

    this.labEqDbsFacade.error$.pipe(takeUntil(this.unsubscribe)).subscribe((error) => {
      if (error) {
          this.labEqDbItemCreationFailure(TableId.databases, error); 
      }
    });

    // this.labEqDbsFacade.getUpdated$.pipe(takeUntil(this.unsubscribe)).subscribe((dto) => {
    //   if (dto) {
    //     const item = this.getTableItem(TableId.databases, dto.id);
    //     if (item) {
    //       //this.updateSucceeded(item); 
    //     }
    //   }
    // });

    this.labEqDbsFacade.deletedLabEqDb$.pipe(takeUntil(this.unsubscribe)).subscribe((deletedId) => {
      if (deletedId) {
        const item = this.getTableItem(TableId.databases, deletedId);
        if (item)
          this.deleteSucceeded(item); 
      }
    });


    this.labEqTradesFacade.createdId$.pipe(takeUntil(this.unsubscribe)).subscribe((createdId) => {
      if (createdId) {
        let id = createdId ? createdId.toString() : undefined; // not sure why createdId can be a number, but .toString() solves the problem
      }
    });

    this.labEqTradesFacade.deletedLabEqTrade$.pipe(takeUntil(this.unsubscribe)).subscribe((deletedId) => {
      if (deletedId) {
        const item = this.getTableItem(TableId.trades, deletedId);
        if (item)
          this.deleteSucceeded(item); 
      }
    });

    this.labEqTradesFacade.error$.pipe(takeUntil(this.unsubscribe)).subscribe((error) => {
      if (error) {
          this.labEqDbItemCreationFailure(TableId.trades, error); 
      }
    });


    /* TODO

    this.labeqCrewsFacade.deletedLabEqCrew$.pipe(takeUntil(this.unsubscribe)).subscribe((deletedId) => {
      const item = this.getTableItem(TableId.crews, deletedId);
      if (item)
         this.deleteSucceeded(item); 
    });
    */

    this.tableDivObserver = new ResizeObserver((entries) => this.resizeObserverCallback(entries));
    
    if (this.route?.routeConfig?.path) {
      this.parseRoutePath(this.route?.routeConfig?.path);
    }

    if (this.route?.params) {
      this.route.params.pipe(takeUntil(this.unsubscribe)).subscribe(params => {
        this.databaseId = params["databaseId"];
        if (this.databaseId == undefined)
            this.databaseId = "";

        this.init(this.databaseId);
      });
    }
  }

  parseRoutePath(path) {
    const parts = path.split("/");
    if (parts[0].startsWith("labor"))
      this.labEqType = LabEqType.Labor;
    else if (parts[0].startsWith("equip"))
      this.labEqType = LabEqType.Equipment;

    this.isDatabaseTable = (parts[1] == "databases");
    this.showHeaderCard = ! this.isDatabaseTable;
    if (this.isDatabaseTable)
      this.displayedTables = this.tables.filter(table => table.id === TableId.databases);
    else
      this.displayedTables = this.tables.filter(table => table.id !== TableId.databases);
  }

  init(databaseId: string) {
    const databaseTable = this.getTable(TableId.databases);
    databaseTable.isLoading = true;
    this.labEqDbsFacade.loadAllLabEqDbs(this.labEqType);
    this.labEqDbsFacade.allLabEqDbs$.subscribe((allLabEqDbs) => {
        allLabEqDbs.forEach(labEqDbDto => {
          let newLabEqItem = new LabEqItemRow(TableId.databases, labEqDbDto);
          databaseTable.items.push(newLabEqItem);
        });
      
        let labEqDbDto = allLabEqDbs.firstOrDefault(dto => dto.id == databaseId);
        if (labEqDbDto) {
          this.labEqDbDto = labEqDbDto;
        } else {
          this.isNewLabEqDb = true;
          this.labEqDbDto.name = "";
          this.labEqDbDto.type = this.labEqType;
          this.labEqDbDto.id = databaseId;
        }

        this.databaseNameLogic.setValueDirect(this.labEqDbDto.name ?? "");
        this.existingOtherLabEqDbNames = allLabEqDbs.filter(dto => dto.id !== databaseId).map(rec => rec.name ?? "");
        databaseTable.isLoading = false;
      });

    const tradesTable = this.getTable(TableId.trades);
    if (tradesTable) {
      tradesTable.isLoading = true;
      this.labEqTradesFacade.loadAllLabEqTrades(databaseId);
      this.labEqTradesFacade.allLabEqTrades$.subscribe((allLabEqTrades) => {
        allLabEqTrades.forEach(labEqTradeDto => {
          let newLabEqItem = new LabEqItemRow(TableId.trades, labEqTradeDto);
          tradesTable.items.push(newLabEqItem);
        });

        tradesTable.setEmptyState();      
        tradesTable.isLoading = false;
      });    
    }

    const crewsTable = this.getTable(TableId.crews);
    if (crewsTable) {
      crewsTable.isLoading = true;
      const allLabEqCrews = MockLabEqCrewDto.getMockCrews();
      //this.labeqCrewsFacade.loadAllLabEqCrewss(labeqdbId);
      //this.labeqCrewsFacade.allLabEqCrews$.subscribe((allLabEqCrews) => {
        allLabEqCrews.forEach(labEqCrewDto => {
          let newLabEqItem = new LabEqItemRow(TableId.crews, labEqCrewDto);
          crewsTable.items.push(newLabEqItem);
        });

        crewsTable.setEmptyState();      
        crewsTable.isLoading = false;
      //});    
    }

  }

  get dataIsLoading(): boolean {
    return this.tables.any(table => table.isLoading);
  }
/*
  onSelectRow(tableId: string, id: string) {
    const table = this.tables.find(t => t.id == tableId);
    if (table)
      table.selectedId = id;
  }

  onDoubleClickRow(tableId: string, id: string) {
    const table = this.tables.find(t => t.id == tableId);
    if (table) {
      table.selectedId = id;
      this.editSelectedRecord(tableId);
    }
  }
*/
  onTableKey(event: KeyboardEvent, table: LabEqDbTableDefinition) {
    if (event.ctrlKey && event.key === "f") {
      table.findState.setFocusToTextInput(table.id + "-");

      event.stopPropagation();
      event.preventDefault();
    }
  }
 
  onTableKeyUp(event: KeyboardEvent, table: LabEqDbTableDefinition) {
    //console.log("onTableKeyUp Key " + (event.ctrlKey ? "ctrl+" : "") + event.key);
    this.onTableKey(event, table);
  }

  onTableKeyDown(event: KeyboardEvent, table: LabEqDbTableDefinition) {
    //console.log("onTableKeyDown Key " + (event.ctrlKey ? "ctrl+" : "") + event.key);
    this.onTableKey(event, table);
  }

/* handled by the TableComponent
  onKeyDownTable(tableId: string, event: KeyboardEvent) {
    const table = this.tables.find(t => t.id == tableId);
    if (table) {
      const index = table.items.findIndex(i => i.id == table.selectedId);
      if (event.key === KeyboardEventKey.ArrowDown) {
        if (index < table.items.length - 1) {
          table.selectedId = table.items[index + 1].id;
          this.scrollSelectedTableRowIntoView(tableId);
        }
        event.stopPropagation();
        event.preventDefault();
      }
      else if (event.key === KeyboardEventKey.ArrowUp) {
        if (index > 0) {
          table.selectedId = table.items[index - 1].id;
          this.scrollSelectedTableRowIntoView(tableId);
        }
        event.stopPropagation();
        event.preventDefault();
      }
      else if (event.key === KeyboardEventKey.Enter) {
        this.editSelectedRecord(tableId);
        event.stopPropagation();
      }
      else if (event.ctrlKey && event.key === "f") {
        table.showFind = true;
        setTimeout(() => {
          const find = document.getElementById(tableId + "-find-text-input");
          if (find)
            find.focus();
        }, 1);
        event.stopPropagation();
        event.preventDefault();
      }
    }

  }
*/
/*
  isFieldValueUnique(tableId: string, field: string, value: string): boolean {
    const table = this.tables.find(t => t.id === tableId);
    if (table) {
      if (this.dialogMode === "create") {
        const found = table.items.find(rec => rec[field] === value);
        return found === undefined;
      } else { //this.dialogMode === "edit"
        // if we are editing an existing record, don't check against itself
        const found = table.items.find(rec => rec[field] === value && rec.id !== table.selectedId);
        return found === undefined;
      }
    }

    return undefined;
  }

  addLabEqTrade(code: string, name: string, validateOnly = false): string {
    const tableId = TableId.trades;
    let error = "";

    if (!code && !validateOnly) {
      error = "Code must not be blank";
    }
    else if (code.length > this.codeMaxLength) {
      error = "Code must be " + this.codeMaxLength + " characters or less";
    }
    else if (! this.isFieldValueUnique(tableId, nameof<LabEqTradeDto>("code"), code)) {
      error = "Code must be unique";
    }
    
    this.setNewRecordCodeError(error);

    if (name.length > this.nameMaxLength) {
      error = "Name must be " + this.nameMaxLength + " characters or less";
      this.setNewRecordNameError(error);
    }
    else {
      this.setNewRecordNameError("");
    }

    if (error) {
      return error;
    }
  
    if (! validateOnly && this.dialogMode === "create") {
      const rec = new LabEqTradeDto();
      rec.id = Guid.create().toString();
      rec.code = code;
      rec.name = name;
      rec.lastModified = new Date();

      const table = this.tables.find(t => t.id == tableId);
      table.items.push(new LabEqItemRow(TableId.trades, rec, true));
      table.selectedId = rec.id;
  
      //TODO: save it in the db
    }
    else if (!validateOnly && this.dialogMode === "edit") {
      const table = this.tables.find(t => t.id == tableId);
      const trade = table.items.find(i => i.id === table.selectedId).labeqItem;
      trade.code = code;
      trade.name = name;
      trade.lastModified = new Date();

      //TODO: update db
    }

    return error;
  }

  addLabEqRateTable(name: string, validateOnly = false): string {
    const tableId = TableId.rateTables;
    let error = "";

    if (!name && !validateOnly) {
      error = "Name must not be blank";
    }
    else if (name.length > this.nameMaxLength) {
      error = "Name must be " + this.nameMaxLength + " characters or less";
    }
    else if (! this.isFieldValueUnique(tableId, nameof<LabEqRateTableDto>("name"), name)) {
      error = "Name must be unique";
    }

    this.setNewRecordNameError(error);

    if (error) {
      return error;
    }
    
    if (!validateOnly && this.dialogMode === "create") {
      const rec = new LabEqRateTableDto();
      rec.id = Guid.create().toString();
      rec.name = name;
      rec.lastModified = new Date();

      const table = this.tables.find(t => t.id == tableId);
      table.items.push(new LabEqItemRow(TableId.rateTables, rec, true));
      table.selectedId = rec.id;
  
      //TODO: save it in the db
    }
    else if (!validateOnly && this.dialogMode === "edit") {
      const table = this.tables.find(t => t.id == tableId);
      const ratetable = table.items.find(i => i.id === table.selectedId).labeqItem;// as LabEqRateTableDto;
      ratetable.name = name;
      ratetable.lastModified = new Date();

      //TODO: update db
    }

    return error;
  }

  addLabEqCrew(code: string, name: string, validateOnly = false): string {
    const tableId = TableId.crews;
    let error = "";

    if (!code && !validateOnly) {
      error = "Code must not be blank";
    }
    else if (code.length > this.codeMaxLength) {
      error = "Code must be " + this.codeMaxLength + " characters or less";
    }
    else if (! this.isFieldValueUnique(tableId, nameof<LabEqCrewDto>("code"), code)) {
      error = "Code must be unique";
    }

    this.setNewRecordCodeError(error);

    if (name.length > this.nameMaxLength) {
      error = "Name must be " + this.nameMaxLength + " characters or less";
      this.setNewRecordNameError(error);
    }
    else {
      this.setNewRecordNameError("");
    }

    if (error) {
      return error;
    }
    
    if (!validateOnly && this.dialogMode === "create") {
      const rec = new LabEqCrewDto();
      rec.id = Guid.create().toString();
      rec.code = code;
      rec.name = name;
      rec.lastModified = new Date();

      const table = this.tables.find(t => t.id == tableId);
      table.items.push(new LabEqItemRow(tableId, rec, true));
      table.selectedId = rec.id;
  
      //TODO: save it in the db
    }
    else if (!validateOnly && this.dialogMode === "edit") {
      const table = this.tables.find(t => t.id == tableId);
      const crew = table.items.find(i => i.id === table.selectedId).labeqItem;
      crew.code = code;
      crew.name = name;
      crew.lastModified = new Date();

      //TODO: update db
    }

    return error;
  }

  addLabEqBlend(name: string, validateOnly = false): string {
    const tableId = TableId.blends;
    let error = "";

    if (!name && !validateOnly) {
      error = "Name must not be blank";
    }
    else if (name.length > this.nameMaxLength) {
      error = "Name must be " + this.nameMaxLength + " characters or less";
    }
    else if (! this.isFieldValueUnique(tableId, nameof<LabEqBlendedRateTableDto>("name"), name)) {
      error = "Name must be unique";
    }

    this.setNewRecordNameError(error);

    if (error) {
      return error;
    }
    
    if (!validateOnly && this.dialogMode === "create") {
      const rec = new LabEqBlendedRateTableDto();
      rec.id = Guid.create().toString();
      rec.name = name;
      rec.lastModified = new Date();

      const table = this.tables.find(t => t.id == tableId);
      table.items.push(new LabEqItemRow(TableId.blends, rec, true));
      table.selectedId = rec.id;

      //TODO: save it in the db
    }
    else if (!validateOnly && this.dialogMode === "edit") {
      const table = this.tables.find(t => t.id == tableId);
      const blend = table.items.find(i => i.id === table.selectedId).labeqItem;// as LabEqBlendedRateTableDto;
      blend.name = name;
      blend.lastModified = new Date();

      //TODO: update db
    }

    return error;
  }

  createOrEditRecord(tableId: string, code: string, name: string, validateOnly = false): string {
    code = code?.trim();
    name = name?.trim();
    let error = "";
    switch (tableId) {
      case TableId.trades:
        error = this.addLabEqTrade(code, name, validateOnly);
        break;

      case TableId.rateTables:
        error = this.addLabEqRateTable(name, validateOnly);
        break;

      case TableId.crews:
        error = this.addLabEqCrew(code, name, validateOnly);
        break;

      case TableId.blends:
        error = this.addLabEqBlend(name, validateOnly);
        break;
    }

    return error;
  }

  onNewRecordCloseKeyDown(event) {
    switch (event.key) {
      case KeyboardEventKey.Enter:
      case KeyboardEventKey.Space:
        this.onNewRecordCancel();
        break;
    }
  }

  onNewRecordCodeKeyDown(event) {
    switch (event.key) {
      case KeyboardEventKey.Enter:
        this.onNewRecordOK();
        break;

      case KeyboardEventKey.Escape:
        this.onNewRecordCancel();
        break;
    }
  }

  onNewRecordNameKeyDown(event) {
    switch (event.key) {
      case KeyboardEventKey.Enter:
        this.onNewRecordOK();
        break;

      case KeyboardEventKey.Escape:
        this.onNewRecordCancel();
        break;
    }
  }
*/
  onClickOutside(tableId) {
    /*
    const table = this.tables.find(t => t.id == tableId);
    if (table)
      table.selectedId = undefined;
    */
    //should we unselect all?
    // for (var ix; ix < this.tables.length; ix++) {
    //   const table = this.tables[ix];
    //   table.selectedId = undefined;
    // }
  }


/*
  findTextIn(findIn: string, text: string, matchcase: boolean, matchwholeword: boolean): boolean {
    if (!matchcase && !matchwholeword) {
      text = text.toLowerCase();
      return findIn.toLowerCase().includes(text);
    }
    else if (matchcase && !matchwholeword) {
      return findIn.includes(text);
    }
    else if (matchwholeword) {
      if (! matchcase) {
        findIn = findIn.toLowerCase();
        text = text.toLowerCase();
      }

      const ixFind = findIn.indexOf(text);
      if (ixFind < 0)
        return false;

      if ((ixFind === 0 || !findIn[ixFind - 1].isAlphaNumeric())
          && (ixFind + text.length === findIn.length || !findIn[ixFind + text.length].isAlphaNumeric())) {
            return true;
      }
    }

    return false;
  }

  doFindPrevious(tableId: string, text: string) {
    const table = this.tables.find(t => t.id == tableId);
    let selectedIdWasUndefined = false;

    if (!text || !table.items || !table.items.length) {
      return;
    }

    if (!table.selectedId) {
      selectedIdWasUndefined = true;
      table.selectedId = table.items.last().id;
    }

    //find the current selection
    let index = table.items.findIndex(db => db.id == table.selectedId);
    let start = index;
    let found = false;

    //search from start to beginning
    if (!selectedIdWasUndefined)
      --index;

    while (index >= 0) {
      if (this.findTextIn(table.items[index][table.columns[0]], text, table.matchCase, table.matchWholeWord)) {
        found = true;
        break;
      }
      else if (table.columns.length == 2 && this.findTextIn(table.items[index][table.columns[1]], text, table.matchCase, table.matchWholeWord)) {
        found = true;
        break;
      }

      --index;
    }

    if (! found) {
      //search from the end back to start
      index = table.items.length - 1;
      while (index >= start) {
        if (this.findTextIn(table.items[index][table.columns[0]], text, table.matchCase, table.matchWholeWord)) {
          found = true;
          break;
        }
        else if (table.columns.length == 2 && this.findTextIn(table.items[index][table.columns[1]], text, table.matchCase, table.matchWholeWord)) {
          found = true;
          break;
        }
    
        --index;
      }
    }

    if (found) {
      table.selectedId = table.items[index].id;
      this.scrollSelectedTableRowIntoView(tableId);
    }
  }

  doFindNext(tableId: string, text: string) {
    const table = this.tables.find(t => t.id == tableId);
    let selectedIdWasUndefined = false;

    if (!text || !table.items || !table.items.length) {
      return;
    }

    if (!table.selectedId) {
      selectedIdWasUndefined = true;
      table.selectedId = table.items[0].id;
    }

    //find the current selection
    let index = table.items.findIndex(rec => rec.id == table.selectedId);
    let start = index;
    let found = false;

    //search from start to the end
    if (!selectedIdWasUndefined)
      ++index;
    while (index < table.items.length) {
      if (this.findTextIn(table.items[index][table.columns[0]], text, table.matchCase, table.matchWholeWord)) {
        found = true;
        break;
      }
      else if (table.columns.length == 2 && this.findTextIn(table.items[index][table.columns[1]], text, table.matchCase, table.matchWholeWord)) {
        found = true;
        break;
      }

      ++index;
    }

    if (! found) {
      //search from 0 back to start
      index = 0;
      while (index <= start) {
        if (this.findTextIn(table.items[index][table.columns[0]], text, table.matchCase, table.matchWholeWord)) {
          found = true;
          break;
        }
        else if (table.columns.length == 2 && this.findTextIn(table.items[index][table.columns[1]], text, table.matchCase, table.matchWholeWord)) {
          found = true;
          break;
        }
    
        ++index;
      }
    }

    if (found) {
      table.selectedId = table.items[index].id;
      this.scrollSelectedTableRowIntoView(tableId);
    }
  }

  findTextOnKeyDown(tableId: string, event: KeyboardEvent) {
    const table = this.tables.find(t => t.id == tableId);

    switch (event.key) {
      case "F3":
      case "Enter":
        if (event.shiftKey)
          this.doFindPrevious(tableId, table.findLogic.value);
        else
          this.doFindNext(tableId, table.findLogic.value);
        event.stopPropagation();
        event.stopImmediatePropagation();
        break;

      case "Escape":
        this.scrollSelectedTableRowIntoView(tableId, true);
        break;
      }
  }

  onFindPrevious(tableId: string) {
    const table = this.tables.find(t => t.id == tableId);
    this.doFindPrevious(tableId, table.findLogic.value);
  }

  onFindNext(tableId: string) {
    const table = this.tables.find(t => t.id == tableId);
    this.doFindNext(tableId, table.findLogic.value);
  }

  onmatchcaseClick(tableId: string) {
    const table = this.tables.find(t => t.id == tableId);
    table.matchCase = !table.matchCase;
  }

  onmatchwholewordClick(tableId: string) {
    const table = this.tables.find(t => t.id == tableId);
    table.matchWholeWord = !table.matchWholeWord;
  }
*/
/*
  duplicateSelectedRecord() {
    //TODO: duplicate the selected record
  }

  deleteSelectedRecord(tableId: string) {
    const table = this.tables.find(t => t.id == tableId);

    //TODO: delete the selected record from the db

    if (table.selectedId) {
      const index = table.items.findIndex(rec => rec.id === table.selectedId);
      table.items.findAndRemove(item => item.id === table.selectedId);
      table.items = [...table.items]; // give angular a new array
      if (index < table.items.length) {
        table.selectedId = table.items[index].id;
      } else if (table.items.length) {
        table.selectedId = table.items.last().id;
      } else {
        table.selectedId = undefined;
      }

      table.setEmptyState();
    }
  }
  
  editSelectedRecord(tableId: string) {
    if (tableId == TableId.trades)
    {
      const table = this.tables.find(t => t.id == tableId);
      const record = table.items.find(i => i.id == table.selectedId);
      this.onShowCreateModal(tableId, "edit");

      setTimeout(() => {
        if (record["code"]) {
          let codeinput = document.getElementById("new-record-code-input") as HTMLInputElement;
          if (codeinput)
            codeinput.value = record["code"];
        }
        
        if (record["name"]) {
          let nameinput = document.getElementById("new-record-name-input") as HTMLInputElement;
          if (nameinput)
            nameinput.value = record["name"];
        }
      }, 1);
    } else if (tableId == TableId.rateTables) {
      this.router.navigate(["labor/ratetable", this.tables[1].selectedId]);
    }
  }

  private blankOutNewRecordForm() {
    const inputIds = [
      "new-record-code-input",
      "new-record-name-input",
    ];

    const divIds = [
      "new-record-code-error",
      "new-record-name-error",
    ];

    for (let ix = 0; ix < inputIds.length; ix++) {
      let input = document.getElementById(inputIds[ix]) as HTMLInputElement;
      if (input) {
        input.value = "";
        input.style.borderBottomColor = "#009AD9";
      }
    }

    for (let ix = 0; ix < divIds.length; ix++) {
      let div = document.getElementById(divIds[ix]) as HTMLElement;
      if (div)
        div.innerText = "";
    }
  }

  private setNewRecordCodeError(error: string) {
    const div = document.getElementById("new-record-code-error") as HTMLElement;
    const input = document.getElementById("new-record-code-input") as HTMLElement;

    if (div) {
      if (error) {
        div.style.backgroundColor = "white";
      }
      else {
        div.style.backgroundColor = "transparent";
      }

      div.innerText = error;
    }

    if (input) {
      if (error) {
        input.style.borderBottomColor = "red";
      }
      else {
        input.style.borderBottomColor = "#009AD9";
      }

      div.innerText = error;
    }
  }

  private setNewRecordNameError(error: string) {
    const div = document.getElementById("new-record-name-error") as HTMLElement;
    const input = document.getElementById("new-record-name-input") as HTMLElement;

    if (div) {
      if (error)
        div.style.backgroundColor = "white";
      else
        div.style.backgroundColor = "transparent";

      div.innerText = error;
    }

    if (input) {
      if (error) {
        input.style.borderBottomColor = "red";
      }
      else {
        input.style.borderBottomColor = "#009AD9";
      }

      div.innerText = error;
    }
  }

  onShowCreateModal(tableId: string, mode: "create" | "edit") {
    const table = this.tables.find(t => t.id == tableId);
    this.tableIdForCreateOrEditDialog = tableId;
    this.dialogMode = mode;
    const titlediv = document.getElementById("new-record-dialog-title") as HTMLElement;
    titlediv.innerText = mode === "create" ? table.titleForCreate : table.titleForEdit;

    this.showCodeFieldForNew = table.columns.length == 2;

    const okbutton = document.getElementById("new-record-ok-button") as HTMLElement;
    okbutton.innerText = mode === "create" ? "Create" : "Save";

    this.newRecordModal.show();

    setTimeout(() => {
      let input = document.getElementById("new-record-code-input") as HTMLInputElement;
      if (input) {
        input.focus();
      } else {
        input = document.getElementById("new-record-name-input") as HTMLInputElement;
        if (input)
          input.focus();
      }
    }, 1);
  }

  onKeyDownCreate(event: KeyboardEvent, tableId: string) {
    if (event.key == KeyboardEventKey.Space || event.key == KeyboardEventKey.Enter) {
      this.onShowCreateModal(tableId, "create");
    }
    event.stopPropagation();
    event.preventDefault();
  }

  onChangeNewRecordCode() {
    const tableId = this.tableIdForCreateOrEditDialog;
    const codeinput = document.getElementById("new-record-code-input") as HTMLInputElement;
    const nameinput = document.getElementById("new-record-name-input") as HTMLInputElement;
    const code = codeinput ? codeinput.value : "";
    const name = nameinput ? nameinput.value : "";
    this.createOrEditRecord(tableId, code, name, true);
  }

  onChangeNewRecordName() {
    const tableId = this.tableIdForCreateOrEditDialog;
    const codeinput = document.getElementById("new-record-code-input") as HTMLInputElement;
    const nameinput = document.getElementById("new-record-name-input") as HTMLInputElement;
    const code = codeinput ? codeinput.value : "";
    const name = nameinput ? nameinput.value : "";
    this.createOrEditRecord(tableId, code, name, true);
  }

  scrollSelectedTableRowIntoView(tableId: string, focus = false) {
    setTimeout(() => {
      const table = this.tables.find(t => t.id == tableId);
      if (table) {
        const index = table.items.findIndex(i => i.id === table.selectedId);
        const div = document.getElementById(tableId + "-row-" + index);
        if (div) {
          div.scrollIntoView({block: "nearest", inline: "nearest"});
          if (focus) {
            div.focus();
          }
        }
      }
    }, 1);
  }

  onNewRecordOK() {
    const tableId = this.tableIdForCreateOrEditDialog;
    const codeinput = document.getElementById("new-record-code-input") as HTMLInputElement;
    const nameinput = document.getElementById("new-record-name-input") as HTMLInputElement;
    const code = codeinput ? codeinput.value : "";
    const name = nameinput ? nameinput.value : "";
    const error = this.createOrEditRecord(tableId, code, name);
    if (error) {
      // Nothing to do. The error is already displayed.
    } else {
      this.blankOutNewRecordForm();
      if (this.dialogMode === "edit") {
        this.newRecordModal.hide();
        this.scrollSelectedTableRowIntoView(tableId);
      }
      else {
        //don't close the modal, allow creation of more records
        this.scrollSelectedTableRowIntoView(tableId);
      }
    }
  }

  onNewRecordCancel() {
    const tableId = this.tableIdForCreateOrEditDialog;
    this.blankOutNewRecordForm();
    this.newRecordModal.hide();
    this.scrollSelectedTableRowIntoView(tableId, true);
  }

  get newRecordModalStyle(): { [key: string]: string } {
    let width = 600;
    let height = 300;
    return {
      width: width + "px",
      left: "calc(50% - " + width / 2 + "px)",
      height: height + "px",
      top: "calc(50% - " + height / 2 + "px)",
    };
  }
*/
  // Snackbar stuff
  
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

  get snackBarIsOpen(): boolean {
    return false;
    // return (
    //   this._snackbarService.entry !== undefined &&
    //   this._snackbarService.entry.actionType === SnackbarEntryActionType.Undo
    // );
  }

  ngOnDestroy(): void {
    //console.log("lifecycle hook called: ngOnDestroy");

    this.translationLanguageChanged.destroy();
    //this.snackbarService.clearEntry();

    this.saveUserSettings();
    this.destroyTableSizeObserver();
  }

  ngAfterViewChecked() {
    //console.log("lifecycle hook called: ngAfterViewChecked");

    this.focusHelper.setFocusOnPendingId();
  }

  resizeObserverCallback(entries: ResizeObserverEntry[]) {
      entries.forEach(entry => {
        let table = this.tables.firstOrDefault(table => table.containerDivId == entry.target.id);
        if (table && table.isVisible) {
          const element = table.containerDiv;
          if (element && element.style) {
            const height = element.style.height;
            if (table.containerDivHeight != height) {
                table.containerDivHeight = height;
            }
          }
        }
    });
  }

  destroyTableSizeObserver() {
    if (this.tableDivObserver)
        this.tableDivObserver.disconnect();
  }

  loadUserSettings() {
    this.userAppSettingManager.getSettingByKeys(this.userSettingsKey).subscribe(settings => {
      this.userSettings = settings ?? {} as UserAppSettingsLabEqDb;
      this.tables.forEach(table => {
        if (this.userSettings.page?.closedTables) {
          let isClosed = this.userSettings.page.closedTables[table.id] ?? false;

          table.isVisible = ! isClosed;
        }

        if (this.userSettings.page?.tableHeights) {
          let height = this.userSettings.page.tableHeights[table.id];
          if (height)
            table.containerDivHeight = height;
        }
      });
    });
  }

  saveUserSettings() {
    let anyNonDefaults = this.tables.any(table => (! table.isVisible || (table.isResizable && table.containerDivHeight !== LabEqDbTableDefinition.resizableDivHeightDefault)));

    if (anyNonDefaults) {
        if ( ! this.userSettings.page)
            this.userSettings.page = {tableHeights: {}, closedTables: {}};
        else {
            if ( ! this.userSettings.page.tableHeights)
                this.userSettings.page.tableHeights = {};

            if ( ! this.userSettings.page.closedTables)
                this.userSettings.page.closedTables = {};
        }
        
        this.tables.forEach(table => {
            if (table.isResizable) {
              this.userSettings.page.closedTables[table.id] = ! table.isVisible;
              this.userSettings.page.tableHeights[table.id] = table.containerDivHeight;
            }
        });

        this.userAppSettingManager.setSettingByKeys(this.userSettings, this.userSettingsKey);
    }
  }

  languageChanged() {
    this.codeLabel = this.translation.translate("code");
    this.nameLabel = this.translation.translate("name");
    this.lastModifiedLabel = this.translation.translate("lastModified");
    this.setBreadcrumbs();


    this.tables.forEach(table => {
      table.columnInfos.forEach(ci => ci.fieldDisplayName = this.translation.translate(ci.fieldName)); 
      this.loadMemberMoreMenuItems(table);
    });   
  }

  createTableColumnInfos(tableId: TableId): SimpleColumnInfo[] {
    const codeFieldName = FieldPath.nameof<LabEqItemRow>("code")
    const nameFieldName = FieldPath.nameof<LabEqItemRow>("name");
    const lastModifiedFieldName = FieldPath.nameof<LabEqItemRow>("lastModified");

    const labEqItemColumnInfos: SimpleColumnInfo[] = [];

    // make all maxLengths +1 so we can validate and show error when exceeded
    if (tableId == TableId.trades) {
        labEqItemColumnInfos.push(this.createColumnInfo(codeFieldName, this.codeLabel, 30, DataType.String, LabEqTradeDto.constraints.code.maxLength+1));
        labEqItemColumnInfos.push(this.createColumnInfo(nameFieldName, this.nameLabel, 60, DataType.String, LabEqTradeDto.constraints.name.maxLength+1));
    } else if (tableId == TableId.crews) {
        labEqItemColumnInfos.push(this.createColumnInfo(codeFieldName, this.codeLabel, 30, DataType.String, LabEqCrewDto.constraints.code.maxLength+1));
        labEqItemColumnInfos.push(this.createColumnInfo(nameFieldName, this.nameLabel, 60, DataType.String, LabEqCrewDto.constraints.name.maxLength+1));
    } else if (tableId == TableId.rateTables) {
        labEqItemColumnInfos.push(this.createColumnInfo(nameFieldName, this.nameLabel, 90, DataType.String, LabEqRateTableDto.constraints.name.maxLength+1));
    } else if (tableId == TableId.blends) {
        labEqItemColumnInfos.push(this.createColumnInfo(nameFieldName, this.nameLabel, 90, DataType.String, LabEqBlendedRateTableDto.constraints.name.maxLength+1));
    }else if (tableId == TableId.databases) {
        labEqItemColumnInfos.push(this.createColumnInfo(nameFieldName, this.nameLabel, 90, DataType.String, LabEqDbDto.constraints.name.maxLength+1));
    }

    labEqItemColumnInfos.push(this.createColumnInfo(lastModifiedFieldName, this.lastModifiedLabel, 30, DataType.Date));
    return labEqItemColumnInfos;
  }

  private createColumnInfo(
    fieldName: string,
    label: string,
    width: number,
    dataType: DataType,
    maxLength?: number): SimpleColumnInfo {
    const align = dataType === DataType.Number ? "right" : "left";
    const columnInfo = new SimpleColumnInfo(fieldName, label, dataType, width, align);

    columnInfo.label = label;
    columnInfo.maxLengthOrValue = maxLength;
    return columnInfo;
  }


  loadMemberMoreMenuItems(table: LabEqDbTableDefinition) {
      table.moreMenuItems.clear();

      let moreMenuItem = new DropdownItem(this.translation.translate("delete"));
      moreMenuItem.key = MoreKeys.Delete;
      moreMenuItem.icon = "delete";
      moreMenuItem.isSvgIcon = false;
      table.moreMenuItems.push(moreMenuItem);

      moreMenuItem = new DropdownItem(this.translation.translate("duplicate"));
      moreMenuItem.key = MoreKeys.Duplicate;
      moreMenuItem.icon = "content_copy";
      moreMenuItem.isSvgIcon = false;
      table.moreMenuItems.push(moreMenuItem);

      if (table.id != TableId.trades) {
        moreMenuItem = new DropdownItem(this.translation.translate("edit"));
        moreMenuItem.key = MoreKeys.Edit;
        moreMenuItem.icon = "edit";
        moreMenuItem.isSvgIcon = false;
        table.moreMenuItems.push(moreMenuItem);
      }
  }  

  refreshMoreMenuItems(tableId: TableId) {
    const table = this.getTable(tableId);
    if (table)
      table.refreshMoreMenuItems();
  }
  

  invokeCommandOnRow(event: { row: LabEqItemRow, menuItem: string }) {
      if ( ! event)
          return;

      if (event.menuItem === MoreKeys.Delete) {
          this.deleteItemFromService(event.row)
      } else if (event.menuItem === MoreKeys.Duplicate) {
          this.duplicateLabEqItemRow(event.row)
      } else if (event.menuItem === MoreKeys.Edit) {
          this.editLabEqItemRow(event.row)
      } else if (event.menuItem === MoreKeys.Up || event && event.menuItem === MoreKeys.Down) {
          const table = this.getTable(event.row.tableId);
          let index = table.items.indexOf(event.row);
          if (event.menuItem === MoreKeys.Up && index > 0)
              table.selectedId = table.items[index-1].id;
          else if (event.menuItem === MoreKeys.Down && index+1 < table.items.length)
              table.selectedId = table.items[index+1].id;
      }
  }

  duplicateLabEqItemRow(rowToDuplicate: LabEqItemRow) {
    this.createLabEqItemRow(rowToDuplicate.tableId, rowToDuplicate);     
  }

  deleteItemFromService(row: LabEqItemRow) {
      if (row.isNewItem) {
          // wait, it's a new item (never created in service) so nothing to do, actually
          this.deleteSucceeded(row);
      } else {      
          row.isNewItem = false;
          this.refreshMoreMenuItems(row.tableId);

          if (row.tableId == TableId.trades) {
              this.labEqTradesFacade.deleteLabEqTrade(row.labEqItem.id);
          } else if (row.tableId == TableId.crews) {
              //this.labeqCrewsFacade.deleteLabEqCrew(row.labeqItem.id);
          } else if (row.tableId == TableId.rateTables) {
              //this.labeqRateTablesFacade.deleteLabEqRateTable(row.labeqItem.id);
          } else if (row.tableId == TableId.blends) {
              //this.labeqBlendedRateTablesFacade.deleteLabEqBlendedRateTable(row.labeqItem.id);
          } else if (row.tableId == TableId.databases) {
              this.labEqDbsFacade.deleteLabEqDb(row.labEqItem.id);
          }

          this.deleteSucceeded(row); // TODO remove this here when the facades code above works
      }
  }

  deleteSucceeded(item: LabEqItemRow) {
      const table = this.getTable(item.tableId);
      let index = table.items.indexOf(item);
      if (index >= 0) {
        //item.labeqItem.isDeleted = true;
        table.items.remove(item);
        table.items = [...table.items];
        if (index >= table.items.length)
            index = table.items.length - 1;

        table.selectedId = undefined;
        if (index >= 0)
            table.selectedId = table.items[index].id;

        table.setEmptyState();
      }
  }

  deleteFailed(item: LabEqItemRow, error: any) {
      console.log("delete failed on " + item.id + ":  " + JSON.stringify(error));
  }

  onRowClick(event: {row: LabEqItemRow, textInputFieldName: string} ) {
    const table = this.getTable(event.row.tableId);
    table.selectedRow = event.row;
    table.refreshMoreMenuItems();
  }

  onRowDoubleClick(event: {row: LabEqItemRow} ) {
    const table = this.getTable(event.row.tableId);
    table.selectedRow = event.row;
    this.editLabEqItemRow(event.row);
  }

  onNonRowClick(tableId: TableId) {
    const table = this.getTable(tableId);
    table.selectedId = undefined;
    table.refreshMoreMenuItems();
  }

  editLabEqItemRow(row: LabEqItemRow) {
    if (row.tableId == TableId.trades) {
      // we have no edit panel for trades, so set focus to code field
      const codeElementId = TableComponent.getTextInputId(row.id, 0);
      this.focusHelper.requestFocusOnId(codeElementId);      
    } else if (row.tableId == TableId.rateTables) {
      this.router.navigate(["labor/ratetable/" + row.id]);
    } else if (row.tableId == TableId.crews) {
      this.router.navigate(["labor/crew/" + row.id]);
    } else if (row.tableId == TableId.blends) {
      this.router.navigate(["labor/blendedratetable/" + row.id]);
    } else if (row.tableId == TableId.databases) {
      this.router.navigate(["labor/tables/" + row.id]);
    }    
  }

  createLabEqItemDto(tableId: TableId): LabEqItem {
    let item: LabEqItem;
    if (tableId === TableId.trades)
      item = new LabEqTradeDto();
    else  if (tableId === TableId.crews)
      item = new LabEqCrewDto();
    else  if (tableId === TableId.rateTables)
      item = new LabEqRateTableDto();
    else  if (tableId === TableId.blends)
      item = new LabEqBlendedRateTableDto();
    else  if (tableId === TableId.databases)
      item = new LabEqDbDto();
   
    return item;
  }

  copyFromItemRow(table: LabEqDbTableDefinition, copyTo: LabEqItemRow, copyFrom: LabEqItemRow) {
    const copyOfTemplate = this.translation.translate("copyOf");
    const copyCountOfTemplate = this.translation.translate("copyCountOf");

    if (table.hasCodeField) {
      const maxLength = table.columnInfos[0].maxLengthOrValue;
      const newCode = FieldUtils.getCopyOfName(copyFrom.code, table.items.map(i => i.code), maxLength, copyOfTemplate, copyCountOfTemplate);

      copyTo.code = newCode;
      copyTo.name = copyFrom.name;
    } else {
      const maxLength = table.columnInfos[0].maxLengthOrValue;
      const newName = FieldUtils.getCopyOfName(copyFrom.name, table.items.map(i => i.name), maxLength, copyOfTemplate, copyCountOfTemplate);

      copyTo.name = newName;
    } 
  }

  createLabEqItemRow(tableId: TableId, duplicateFromRow?: LabEqItemRow): LabEqItemRow {
      if (tableId !== TableId.databases && this.isNewLabEqDb) {
        const message = this.translation.translate("labeqdbs.nameRequiredMessage");
        this.focusHelper.requestFocusOnId("databaseName");
        this.showSnackbar(message, SnackbarEntryMessageType.Error);
        return undefined;
      }

      const table = this.getTable(tableId);
      let item = this.createLabEqItemDto(tableId);

      let newLabEqItemRow = new LabEqItemRow(tableId, item, true);

      if (duplicateFromRow)
        this.copyFromItemRow(table, newLabEqItemRow, duplicateFromRow);

      table.items = [...table.items, newLabEqItemRow];

      //if (tableId === TableId.trades || tableId === TableId.crews) {
          const current = table.selectedRow;
          let codeElementId: string;
          if (current && current.isNewItem) {
            // if the selection is already on a new item, don't move to another new item
            codeElementId = TableComponent.getTextInputId(current.id, 0);
          } else {
            codeElementId = TableComponent.getTextInputId(item.id, 0);
            table.selectedId = item.id;
          }

          this.focusHelper.requestFocusOnId(codeElementId);
      // } else {
      //   if (tableId === TableId.rateTables)
      //     this.router.navigate(["labor/ratetable", item.id]);
      //   else if (tableId === TableId.blends)
      //     this.router.navigate(["labor/blendedratetable", item.id]);
      // }

      table.setEmptyState();  
      
      return newLabEqItemRow;
  }

  validateFieldChange(row: LabEqItemRow, fieldName: string, newValue: string): { errorCode: string, errorArgs: object } {
    const table = this.getTable(row.tableId);
    const value = newValue.trim();
    const error = { errorCode: "", errorArgs: {} };
    const isCodeField = fieldName == FieldPath.nameof<LabEqItemRow>("code");
    const keyFieldName = table.hasCodeField ? isCodeField : ! isCodeField;

    if (keyFieldName) {
      if ( ! value) {
        if ( ! row.isNewItem)
          error.errorCode = "fieldIsRequired";
      } else {
        const dupValue = table.items.firstOrDefault(item => item != row && item[fieldName] === value);
        
        if (dupValue) {
          error.errorCode = isCodeField ? "codeAlreadyExists2" : "nameAlreadyExists2";
        }
      }
    }

    return error;
  }

  onTextEditChanged(event: { row: LabEqItemRow, fieldName: string, newValue: string }) {
      const row = event.row;
      const fieldName = event.fieldName;
      const table = this.getTable(row.tableId);
      const oldValue = row.labEqItem[fieldName];
      const newValue = event.newValue.trim();

      row.labEqItem[fieldName] = newValue;

      // catch the case where user entered a name but did not enter a code
      if (table.hasCodeField && fieldName !== FieldPath.nameof<LabEqItemRow>("code") && newValue && ! row.code.trim()) {
        row.codeLogic.errorCode = "fieldIsRequired";
        return;
      }

      if (oldValue != newValue) {
        if ( ! row.isNewItem) {
              this.updateFieldToService(row, fieldName, newValue);
          } else if (newValue) {
              this.addItemToService(row);
          }
      }
  }

  updateFieldToService(row: LabEqItemRow, fieldName: string, newValue: string) {
    const patch = new JsonPatch();
    row.labEqItem.lastModified = new Date();
    patch.replace(fieldName, newValue);
    patch.replace(FieldPath.nameof<LabEqItemRow>("lastModified"), row.labEqItem.lastModified);
    
    this.patchToFacade(row.labEqItem, row.tableId, patch);
  }

  patchToFacade(labEqItem: LabEqItem, tableId: TableId, patch: JsonPatch) {
    if (tableId == TableId.trades) {
      this.labEqTradesFacade.updateLabEqTrade(labEqItem as LabEqTradeDto, patch);
    } else if (tableId == TableId.crews) {
      // TODO: this.labeqCrewsFacade.updateLabEqCrew(labEqItem as LabEqCrewDto, patch);
    } else if (tableId == TableId.rateTables) {
      // TODO: this.labeqRateTableFacade.updateLabEqRateTable(labEqItem as LabEqRateTableDto, patch);
    } else if (tableId == TableId.blends) {
      // TODO: this.labeqBlendedRateTableFacade.updateLabEqBlendedRateTable(labEqItem as LabEqBlendedRateTableDto, patch);
    } else if (tableId == TableId.databases) {
      this.labEqDbsFacade.updateLabEqDb(labEqItem as LabEqDbDto, patch);
    }
  }

  addItemToService(row: LabEqItemRow) {
    row.labEqItem.lastModified = new Date();
    row.isNewItem = false;
    this.refreshMoreMenuItems(row.tableId);
    
    if ( ! row.id)
      row.id = FieldUtils.createGuidString();

    this.createToFacade(row.labEqItem, row.tableId);
  }
  
  createToFacade(labEqItem: LabEqItem, tableId: TableId) {   
    if (tableId == TableId.trades) {
        this.labEqTradesFacade.createLabEqTrade(labEqItem as LabEqTradeDto);
    } else if (tableId == TableId.crews) {
    // TODO    this.labeqCrewsFacade.createLabEqCrew(labEqItem as LabEqCrewDto);
    } else if (tableId == TableId.rateTables) {
    // TODO: this.labeqRateTableFacade.createLabEqRateTable(labEqItem as LabEqRateTableDto, patch);
    } else if (tableId == TableId.blends) {
    // TODO: this.labeqBlendedRateTableFacade.createLabEqBlendedRateTable(labEqItem as LabEqBlendedRateTableDto, patch);
    } else if (tableId == TableId.databases) {
      this.labEqDbsFacade.createLabEqDb(labEqItem as LabEqDbDto);
    } 
  }  

  databaseNameEditingComplete() {
    if (this.databaseNameLogic.hasChanges) {
      let currentName = this.labEqDbDto ? this.labEqDbDto.name : "";
      let newName = this.databaseNameLogic.value.trim();

      if (newName != currentName) {
        // update to db
        if ( ! newName) {
          this.databaseNameLogic.errorCode = "fieldIsRequired";
        } else if (this.existingOtherLabEqDbNames.includes(newName)) {
            this.databaseNameLogic.errorCode = "nameAlreadyExists2";
        } else {
          this.labEqDbDto.name = newName;
          this.labEqDbDto.lastModified = new Date();
          if ( ! this.labEqDbDto.id)
            this.labEqDbDto.id = FieldUtils.createGuidString();
    
          if (this.isNewLabEqDb) {
            this.isNewLabEqDb = false;
            this.labEqDbsFacade.createLabEqDb(this.labEqDbDto);
          } else {
            const patch = new JsonPatch();
            patch.replace("/name", newName);
            //patch.replace("/lastModified", this.labEqDbDto.lastModified);
            this.labEqDbsFacade.updateLabEqDb(this.labEqDbDto, patch);
            this.databaseNameLogic.value = newName;
          }
        }
      }
    }
  }

  labEqItemCreationSuccess(tableId: TableId, createId: string) {
    let message = "";
    if (createId && tableId === TableId.databases) {
      message = this.translation.translate("labeqdbs.createSuccessMessage");
      this.labEqDbsFacade.clearCreatedLabEqDb();
    } else if (createId && tableId === TableId.trades) {
        this.labEqTradesFacade.clearCreatedLabEqTrade();
    }

    if (message)
      this.showSnackbar(message, SnackbarEntryMessageType.Success);
  }

  labEqDbItemCreationFailure(tableId: TableId, error: any) {
    if (error) {
      console.log("labEqCreationFailure: " + JSON.stringify(error));
    }
  }

  setBreadcrumbs() {
    this.breadcrumbItems = [];
    //this.breadcrumbItems.push(BreadcrumbItem.createClickItem(this.translation.translate("xxxx"), {}));
    this.breadcrumbItems.push(BreadcrumbItem.createLabelItem(this.labEqDbDto.name));
  }

  cardCheckBoxClicked(tableId: string) {
    const table = this.getTable(tableId);
    if (table) {
      table.isVisible = ! table.isVisible;
    }
  }

  isCardChecked(tableId: string): boolean {
    const table = this.getTable(tableId);
    return table && table.isVisible;
  }

  getTable(tableId: string): LabEqDbTableDefinition {
    const table = this.tables.firstOrDefault(table => table.id === tableId);
    return table;
  }

  getTableItem(tableId: string, itemId: string): LabEqItemRow {
    let item: LabEqItemRow;
    const table = this.tables.firstOrDefault(table => table.id === tableId);
    if (table)
      item = table.items.firstOrDefault(item => item.id == itemId);

    return item;
  }
}

export enum TableId {
  databases = "databases",
  trades = "trades",
  rateTables = "rateTables",
  crews = "crews",
  blends = "blends"
}

export class LabEqDbTableDefinition {
  static resizableDivHeightDefault = "260px";
  id: TableId;
  title: string;
  titleForCreate: string;
  titleForEdit: string;
  items: LabEqItemRow[];
  findState: FindState;
  columns: string[];
  columnInfos: SimpleColumnInfo[];
  moreMenuItems: DropdownItem[] = [];  
  emptyStateData: EmptyStateData;

  initialSortFieldName: string;
  hasCodeField: boolean;
  isVisible = true;
  isResizable: boolean;
  containerDivHeight: string;
  containerDivId: string;
  containerDiv: HTMLElement;

  selectedId?: string;
  isLoading = false;

  get selectedRow(): LabEqItemRow {
    return this.items.firstOrDefault(item => item.id == this.selectedId);
  }

  set selectedRow(value: LabEqItemRow) {
    this.selectedId = value ? value.id : undefined;
  }


  constructor (tableId: TableId, columnInfos: SimpleColumnInfo[], private translation: TranslocoService, snackbarService: SnackbarService) {
    this.id = tableId;
    this.isResizable = tableId !== TableId.databases;
    this.containerDivId = tableId + "-table-div-container";
    this.containerDivHeight = this.isResizable ? LabEqDbTableDefinition.resizableDivHeightDefault : "900px";
    this.items = [];
    this.title = translation.translate("labeq." + tableId + ".title");
    this.titleForCreate = translation.translate("labeq." + tableId + ".titleForCreate");
    this.titleForEdit = translation.translate("labeq." + tableId + ".titleForEdit");
    this.findState = new FindState(translation, snackbarService);
    this.columnInfos = columnInfos;
    this.columns = columnInfos.map(ci => ci.fieldName);
    this.columns.pop(); // remove the lastModified column
    this.hasCodeField = this.columnInfos.any(ci => ci.fieldName == FieldPath.nameof<LabEqItemRow>("code"));   
    this.initialSortFieldName = columnInfos[0].fieldName;
    this.initializeFindState(this.findState);
    this.setEmptyState();
  }

  setEmptyState() {
    const turnOn = this.items.length === 0;
    if (turnOn) {
        this.emptyStateData = new EmptyStateData();
        this.emptyStateData.title = this.translation.translate("emptyStateNoRowsTitle"); // TODO: LOC - maybe have specific messages for the different data types?
        this.emptyStateData.innerHtml = this.translation.translate("emptyStateNoRowsText");
    } else {
        this.emptyStateData = undefined;
    }
  }

  refreshMoreMenuItems() {
    const row = this.selectedRow;
    this.moreMenuItems.forEach(item => {
    if (item.key === MoreKeys.Edit || item.key === MoreKeys.Duplicate)
      item.disabled = ! row || row.isNewItem;
    else if (item.key === MoreKeys.Delete)
      item.disabled = ! row;
    });
  }  

  initializeFindState(findState: FindState) {
    findState.getRowCount = () => { 
        return this.items.length;
    };

    findState.getColumnCount = () => { 
        // we select only rows, not cells
        return 1;
    };

    findState.getFindStartAt = () => {
        if ( ! this.selectedId)
          return undefined;

        const selectedItem = this.items.firstOrDefault(item => item.id === this.selectedId);
        const rowIndex = selectedItem ? this.items.indexOf(selectedItem) : 0; 
        return { rowIndex: rowIndex, columnIndex: 0 };
    };

    findState.getCellTextAt = (rowIndex: number, columnIndex: number) => { 
        let text = "";
        this.columns.forEach(fieldName => text += this.items[rowIndex][fieldName] + "\n");

        return text;
    };

    findState.textWasFound = (rowIndex: number, columnIndex: number) => { 
        this.selectedRow = this.items[rowIndex]; 
        this.refreshMoreMenuItems();
    };
  }
}
