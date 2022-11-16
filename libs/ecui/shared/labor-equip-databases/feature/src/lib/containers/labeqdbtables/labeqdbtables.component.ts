import { Component, OnInit, ViewChild, OnDestroy, ElementRef, Input } from '@angular/core';
import { LabEqBlendedRateTableDto, LabEqCrewDto, LabEqRateTableDto, LabEqTradeDto, /*, LabEqTradesFacade*/ 
LabEqTradesFacade} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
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
  TextInputLogicMode,
  TextInputComponent
} from '@hcworkspace/ecui/ui-common';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { Guid } from 'guid-typescript';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ActivatedRoute, Router } from '@angular/router';
import { nameof } from '@hcworkspace/ecui/utils-common';
import { DialogModule } from '@ngneat/dialog';

@Component({
  selector: 'twineworkspace-labeqdb-tables',
  templateUrl: './labeqdbtables.component.html',
  styleUrls: ['./labeqdbtables.component.scss']
})
export class LabEqDbTablesComponent implements OnInit {
  @ViewChild('newRecordModal') newRecordModal: BsComponentModalComponent;
  
  unsubscribe? = new Subject<void>();
  featureRateTablesAndCrews = false;
  databaseId: string; //the labor "database" all these tables live in
  tablesLoaded = false;
  tableIdForCreateOrEditDialog: string;
  dialogMode: "create" | "edit" = "create";
  showCodeFieldForNew = true;
  codeMaxLength = 40;
  nameMaxLength = 80;

  private ngUnsubscrbe = new Subject();
  
  // The tables that are displayed in this page
  tables: TableDefinition[] = [
    {
      id: TableId.trades, 
      title: "Trades", 
      titleForCreate: "Create New Trade", 
      titleForEdit: "Edit Trade", 
      items: [], 
      columns: [nameof<LabEqTradeDto>("code"), nameof<LabEqTradeDto>("name")], 
      findLogic: new TextInputLogic()
    },
    {
      id: TableId.ratetables, 
      title: "Rate Tables", 
      titleForCreate: "Create New Rate Table", 
      titleForEdit: "Edit Rate Table", 
      items: [], 
      columns: [nameof<LabEqRateTableDto>("name")], 
      findLogic: new TextInputLogic()
    },
    {
      id: TableId.crews, 
      title: "Crews", 
      titleForCreate: "Create New Crew", 
      titleForEdit: "Edit Crew", 
      items: [], 
      columns: [nameof<LabEqCrewDto>("code"), nameof<LabEqTradeDto>("name")], 
      findLogic: new TextInputLogic()
    },
    {
      id: TableId.blends, 
      title: "Blended Rate Tables", 
      titleForCreate: "Create New Blended Rate Table", 
      titleForEdit: "Edit Blended Rate Table", 
      items: [], 
      columns: [nameof<LabEqTradeDto>("name")], 
      findLogic: new TextInputLogic()
    },
];

  constructor(
    public labeqTradesFacade: LabEqTradesFacade,
    private readonly _snackbarService: SnackbarService,
    private navigationFacade: NavigationFacade,
    private translation: TranslocoService,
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
  }

  ngOnInit() {
  
    this.translation.events$
      .pipe(filter(e => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.translation.translate('labeqdb.title');
      });

    // this.route.params.pipe(takeUntil(this.unsubscribe)).subscribe(params => {
    //   this.databaseId = params['databaseId'];
    //   if (this.databaseId) {
    //     this.init(this.databaseId);
    //   }
    // });

    //TODO: load all the tables
    this.tablesLoaded = true;

  }

//  init(databaseId: string) {
    //TODO
    // this.labeqTradesFacade.loadAllLabEqTrades(databaseId);

    // this.labeqTradesFacade.allLabEqTrades$.pipe(takeUntil(this.ngUnsubscrbe)).subscribe(
    //   (data) => {
    //     this.tables[0].items = data;
    //     this.tablesLoaded = true;
    //   },
    //   (error) => console.log('Error getting Trades', error)
    // );
//  }

  toggleFind(tableId: string) {
    const table = this.tables.find(t => t.id == tableId);
    table.showFind = !table.showFind;
    if (table.showFind) {
      setTimeout(() => {
        const findid = table.id + "-find-text-input";
        const findinput = document.getElementById(findid);
        if (findinput) {
          findinput.focus();
        }
      }, 1);
    }
  }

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

  onKeyDownTable(tableId: string, event: KeyboardEvent) {
    const table = this.tables.find(t => t.id == tableId);
    if (table) {
      const index = table.items.findIndex(i => i["id"] == table.selectedId);
      if (event.key === "ArrowDown") {
        if (index < table.items.length - 1) {
          table.selectedId = table.items[index + 1]["id"];
          this.scrollSelectedTableRowIntoView(tableId);
        }
        event.stopPropagation();
        event.preventDefault();
      }
      else if (event.key === "ArrowUp") {
        if (index > 0) {
          table.selectedId = table.items[index - 1]["id"];
          this.scrollSelectedTableRowIntoView(tableId);
        }
        event.stopPropagation();
        event.preventDefault();
      }
      else if (event.key === "Enter") {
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

  isFieldValueUnique(tableId: string, field: string, value: string): boolean {
    const table = this.tables.find(t => t.id === tableId);
    if (table) {
      if (this.dialogMode === "create") {
        const found = table.items.find(rec => rec[field] === value);
        return found === undefined;
      } else { //this.dialogMode === "edit"
        // if we are editing an existing record, don't check against itself
        const found = table.items.find(rec => rec[field] === value && rec["id"] !== table.selectedId);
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
      table.items.push(rec);
      table.selectedId = rec.id;
  
      //TODO: save it in the db
    }
    else if (!validateOnly && this.dialogMode === "edit") {
      const table = this.tables.find(t => t.id == tableId);
      const trade = table.items.find(i => i["id"] === table.selectedId) as LabEqTradeDto;
      trade.code = code;
      trade.name = name;
      trade.lastModified = new Date();

      //TODO: update db
    }

    return error;
  }

  addLabEqRateTable(name: string, validateOnly = false): string {
    const tableId = TableId.ratetables;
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
      table.items.push(rec);
      table.selectedId = rec.id;
  
      //TODO: save it in the db
    }
    else if (!validateOnly && this.dialogMode === "edit") {
      const table = this.tables.find(t => t.id == tableId);
      const ratetable = table.items.find(i => i["id"] === table.selectedId) as LabEqRateTableDto;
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
      table.items.push(rec);
      table.selectedId = rec.id;
  
      //TODO: save it in the db
    }
    else if (!validateOnly && this.dialogMode === "edit") {
      const table = this.tables.find(t => t.id == tableId);
      const crew = table.items.find(i => i["id"] === table.selectedId) as LabEqCrewDto;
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
      table.items.push(rec);
      table.selectedId = rec.id;

      //TODO: save it in the db
    }
    else if (!validateOnly && this.dialogMode === "edit") {
      const table = this.tables.find(t => t.id == tableId);
      const blend = table.items.find(i => i["id"] === table.selectedId) as LabEqBlendedRateTableDto;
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

      case TableId.ratetables:
        error = this.addLabEqRateTable(name, validateOnly);
        if ( ! error && ! validateOnly) {
          this.router.navigate(['/labor/ratetable', this.tables[1].selectedId ?? "abc123"]);          
        }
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
      case "Enter":
      case " ":
        this.onNewRecordCancel();
        break;
    }
  }

  onNewRecordCodeKeyDown(event) {
    switch (event.key) {
      case "Enter":
        this.onNewRecordOK();
        break;

      case "Escape":
        this.onNewRecordCancel();
        break;
    }
  }

  onNewRecordNameKeyDown(event) {
    switch (event.key) {
      case "Enter":
        this.onNewRecordOK();
        break;

      case "Escape":
        this.onNewRecordCancel();
        break;
    }
  }

  onClickOutside(tableId) {
    const table = this.tables.find(t => t.id == tableId);
    if (table)
      table.selectedId = undefined;

    //should we unselect all?
    // for (var ix; ix < this.tables.length; ix++) {
    //   const table = this.tables[ix];
    //   table.selectedId = undefined;
    // }
  }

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
      table.selectedId = table.items.last()["id"];
    }

    //find the current selection
    let index = table.items.findIndex(db => db["id"] == table.selectedId);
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
      table.selectedId = table.items[index]["id"];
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
      table.selectedId = table.items[0]["id"];
    }

    //find the current selection
    let index = table.items.findIndex(rec => rec["id"] == table.selectedId);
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
      table.selectedId = table.items[index]["id"];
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

  duplicateSelectedRecord() {
    //TODO: duplicate the selected record
  }

  deleteSelectedRecord(tableId: string) {
    const table = this.tables.find(t => t.id == tableId);

    //TODO: delete the selected record from the db

    if (table.selectedId) {
      const index = table.items.findIndex(rec => rec["id"] === table.selectedId);
      table.items.findAndRemove(db => db["id"] === table.selectedId);
      if (index < table.items.length) {
        table.selectedId = table.items[index]["id"];
      } else if (table.items.length) {
        table.selectedId = table.items.last()["id"];
      } else {
        table.selectedId = undefined;
      }
    }
  }
  
  editSelectedRecord(tableId: string) {
    if (tableId == TableId.trades)
    {
      const table = this.tables.find(t => t.id == tableId);
      const record = table.items.find(i => i["id"] == table.selectedId);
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
    } else if (tableId == TableId.ratetables) {
      const rateTableId = this.tables.firstOrDefault(t => t.id == TableId.ratetables)?.selectedId;
      if (rateTableId)
        this.router.navigate(['/labor/ratetable', rateTableId]);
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
    if (event.key == " " || event.key == "Enter") {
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
        const index = table.items.findIndex(i => i["id"] === table.selectedId);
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
      width: width + 'px',
      left: 'calc(50% - ' + width / 2 + 'px)',
      height: height + 'px',
      top: 'calc(50% - ' + height / 2 + 'px)',
    };
  }

  // Snackbar stuff
  /*
  showSnackbar(
    message: string,
    messageType: SnackbarEntryMessageType,
    actionType: SnackbarEntryActionType,
    data?: any,
    action?: any
  ) {
    if (data && actionType !== SnackbarEntryActionType.None) {
      this._snackbarService.show('labeqdbs', messageType, message, actionType, (data) => action(data), data);
    } else {
      this._snackbarService.show('labeqdbs', messageType, message, actionType);
    }
  }
  */

  get snackBarIsOpen(): boolean {
    return false;
    // return (
    //   this._snackbarService.entry !== undefined &&
    //   this._snackbarService.entry.actionType === SnackbarEntryActionType.Undo
    // );
  }
}

export enum TableId {
  trades = "trades",
  ratetables = "ratetables",
  crews = "crews",
  blends = "blends"
}

export class TableDefinition {
  id: TableId;
  title: string;
  titleForCreate: string;
  titleForEdit: string;
  items: Object[];
  findLogic: TextInputLogic;
  columns: string[];

  selectedId?: string;
  tablesLoaded? = false;
  showFind? = false;
  matchCase? = false;
  matchWholeWord? = false;
}