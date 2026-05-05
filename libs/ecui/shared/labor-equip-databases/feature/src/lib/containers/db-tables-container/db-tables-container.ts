import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BaseRateColumn, LabEqBlendedRateTableDto, LabEqCrewDto, LabEqDbDto, LabEqDbsFacade, LabEqRateTableDto, LabEqTradeDto, LabEqType, LabEqUserRateColumnType, UserRateColumn } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { BreadcrumbComponent, BreadcrumbItem, SnackbarService, SpinnerComponent, TextInputComponent, TextInputLogic } from '@hcworkspace/ecui/ui-common';
import { FieldUtils, TranslationLanguageChanged } from "@hcworkspace/ecui/utils-common";
import { TranslocoService, TranslocoDirective } from '@jsverse/transloco';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { LabEqItem } from '../../models/labeqitemrow';
import { LabEqDbTableDefinition, TableType } from '../../models/tables';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TitleBarMode, TitleBarService } from '@hcworkspace/ecui/ui-common';
import { LabEqDbTableComponent } from '../../components/labeq-db-table/labeq-db-table.component';
import { cloneDeep } from 'lodash';

@Component({
  selector: 'twineworkspace-labeqdb-tables',
  templateUrl: './db-tables-container.html',
  styleUrls: ['./db-tables-container.scss'],
  imports: [TranslocoDirective, BreadcrumbComponent, TextInputComponent, LabEqDbTableComponent, SpinnerComponent]
})
export class LabEqDatabaseTablesContainer implements OnDestroy, OnInit {
  readonly breadcrumbItems: BreadcrumbItem[] = [];
  unsubscribe = new Subject<void>();
  featureRateTablesAndCrews = false;

  databases: LabEqDbDto[] = [];

  //trades$ = this.labEqDbsFacade.allTrades$;
  trades: LabEqTradeDto[] = [];
  tradesTable: LabEqDbTableDefinition;
  tradeTableType = TableType.trades;

  //crews$ = this.labEqDbsFacade.allCrews$;
  crews: LabEqCrewDto[] = [];
  crewsTable: LabEqDbTableDefinition;
  crewTableType = TableType.crews;

  //rateTables$ = this.labEqDbsFacade.allRateTables$;
  rateTables: LabEqRateTableDto[] = [];
  rateTablesTable: LabEqDbTableDefinition;
  rateTableTableType = TableType.rateTables;

  //blends$ = this.labEqDbsFacade.allBlendedRateTables$;
  blendedRateTables: LabEqBlendedRateTableDto[] = [];
  blendTable: LabEqDbTableDefinition;
  blendTableType = TableType.blends;

  private _database: LabEqDbDto | undefined;
  set database (db: LabEqDbDto | undefined) {
    this._database = db ? {...db} : undefined;
  }
  get database () : LabEqDbDto | undefined {
    return this._database;
  }
  isEquipment = false;
  tableLoading = false;

  databaseNameLogic: TextInputLogic = new TextInputLogic();
  databaseNameMaxLength = LabEqDbDto.constraints.name.maxLength;
  databaseNameMinLength = LabEqDbDto.constraints.name.minLength;

  private translationLanguageChanged: TranslationLanguageChanged;

  constructor(
    private labEqDbsFacade: LabEqDbsFacade,
    private featureFlagsApi: FeatureFlagsApi,
    private router: Router,
    private _snackbarService: SnackbarService,
    private readonly titleBarService: TitleBarService,
    private translation: TranslocoService
  ) {

    this.featureFlagsApi.flagsLoaded$.pipe(takeUntil(this.unsubscribe)).subscribe(flagLoaded => {
      this.featureFlagsApi.featureFlagData$.pipe(takeUntil(this.unsubscribe)).subscribe(data => {
        if (flagLoaded && data != undefined) {
          this.featureRateTablesAndCrews = data.Twine_LaborRateTables ?? false;
        }
      });
    });

    // we really cannot only rely on NGRX "selected database", because we want users to be able to bookmark
    this.labEqDbsFacade.selectedDb$.pipe(take(1)).subscribe(currentDb => {
      let idAndType = this.parseDatabaseFromUrl(this.router.url);

      if (currentDb && idAndType.databaseId == currentDb.id) {
        this.setDatabase(currentDb);
      } else {
        // This doesn't work when refreshing the page because the databases have not been loaded yet.
        // We might need to move this logic to the resolver or add additional logic to wait for databases to be loaded before setting selected database based on url.
        this.labEqDbsFacade.databases$.pipe(take(1)).subscribe(databases => {
          if (databases) {
            let database = databases.find(db => db.id === idAndType.databaseId);
            this.setDatabase(database);
          }
        });
      }
    });

    this.labEqDbsFacade.allTrades$.subscribe(dtos => {
      this.trades = dtos;
    });

    this.labEqDbsFacade.allCrews$.subscribe(dtos => {
      this.crews = dtos;
    });

    this.labEqDbsFacade.allRateTables$.subscribe(dtos => {
      this.rateTables = dtos;
    });

    this.labEqDbsFacade.databases$.subscribe(dtos => {
      this.databases = dtos;
    });

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());

    this.languageChanged();

    this.databaseNameLogic.validatorBlur = () => this.validateDatabaseNameBlur();
    this.databaseNameLogic.validatorKey = () => this.validateDatabaseNameKey();
  }

  get databaseId(): string {
    return this.database?.id;
  }

  setDatabase(database: LabEqDbDto) {
    this.database = database;
    if (this.database) {
      this.isEquipment = this.database.type === LabEqType.Equipment;
      this.databaseNameLogic.value = this.database.name;
    }

    this.setupTitleBarItem();
  }

  parseDatabaseFromUrl(url: string): { databaseId: string; labEqType: LabEqType } {
    let databaseId: string;
    const parts = url.substring(1).split('/');
    let labEqType: LabEqType;
    if (parts[0].startsWith('labor')) {
      labEqType = LabEqType.Labor;
    } else if (parts[0].startsWith('equip')) {
      labEqType = LabEqType.Equipment;
    }

    databaseId = parts[2];
    return { databaseId: databaseId, labEqType: labEqType };
  }

  ngOnInit(): void {
    this.initTables();
    this.setBreadcrumbs();

    this.labEqDbsFacade.deletedTrade$.subscribe(deletedTradeId => {
      if (deletedTradeId) {
        this.tableLoading = false;
      }
    });
  }

  initTables() {
    this.tradesTable = new LabEqDbTableDefinition(TableType.trades, this.translation, this._snackbarService);

    this.crewsTable = new LabEqDbTableDefinition(TableType.crews, this.translation, this._snackbarService);

    this.rateTablesTable = new LabEqDbTableDefinition(TableType.rateTables, this.translation, this._snackbarService);

    this.blendTable = new LabEqDbTableDefinition(TableType.blends, this.translation, this._snackbarService);
  }

  setBreadcrumbs() {
    this.breadcrumbItems.clear();
    this.breadcrumbItems.push(
      BreadcrumbItem.createRouteItem(this.translation.translate('labeq.databases.title'), '/labor/databases/list')
    );
    this.breadcrumbItems.push(
      BreadcrumbItem.createLabelItem(this.translation.translate(this.database?.name))
    );
  }

  validateDatabaseNameBlur(): boolean {
    if (this.databaseNameLogic.hasValue) {
      if (this.databaseNameLogic.value.length > this.databaseNameMaxLength) {
        this.databaseNameLogic.errorCode = "fieldMustBeFewerChars";
        this.databaseNameLogic.errorArgs = { maxLength: this.databaseNameMaxLength };
        return false;
      }

      if (this.databaseNameLogic.value.length < this.databaseNameMinLength) {
        this.databaseNameLogic.errorCode = "fieldMustBeMoreChars";
        this.databaseNameLogic.errorArgs = { minLength: this.databaseNameMinLength };
        return false;
      }

      if (this.databases && this.databaseNameLogic.dirty) {
        const name = this.databaseNameLogic.value.trim();
        const lower = FieldUtils.toLocaleLowerCase(name);
        let newName = true;
        if (this.database && this.database.name && FieldUtils.sameLocaleLowerCase(this.database.name.trim(), lower)) {
          newName = false;
        }
        if (
          this.databases.some(p => FieldUtils.sameLocaleLowerCase(p.name.trim(), lower) && newName)
        ) {
          this.databaseNameLogic.errorCode = "nameAlreadyExists2";
          return false;
        }
      }
    } else {
      this.databaseNameLogic.errorCode = "fieldIsRequired";
      return false;
    }
    this.databaseNameLogic.errorCode = "";
    return true;
  }

  validateDatabaseNameKey(): boolean {
    if (this.databaseNameLogic.hasValue) {
      if (this.databaseNameLogic.value.length > this.databaseNameMaxLength) {
        this.databaseNameLogic.errorCode = "fieldMustBeFewerChars";
        this.databaseNameLogic.errorArgs = { maxLength: this.databaseNameMaxLength };
        return false;
      }
      this.databaseNameLogic.errorCode = "";
      return true;
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
    this.translationLanguageChanged.destroy();
    this.titleBarService.clear();
  }

  setupTitleBarItem() {
    this.titleBarService.titleBarMode = TitleBarMode.LabEqDatabase;
    this.titleBarService.setTitleBarItem(this.database);
  }

  languageChanged() {
    // if you have an UI in this panel, update translated UI here
  }

  onTableToggleClicked(tableType: TableType) {
    let breakpoint = 0;
  }

  onBackToDbClicked() {
    const laborOrEquip = this.isEquipment ? "equipment" : "labor";
    this.router.navigate([laborOrEquip + "/databases"]);
  }

  onTradeCreateItem(item: LabEqItem) {
    const dto = item as LabEqTradeDto;
    dto.databaseId = this.databaseId;

    this.labEqDbsFacade.createTrade(dto);
    this.updateLastModifiedDate();
  }

  onTradeUpdateItem(item: LabEqItem) {
    const dto = item as LabEqTradeDto;
    this.labEqDbsFacade.updateTrade(dto);
    this.updateLastModifiedDate();
  }
  onTradeDeleteItem(id: string) {
    this.tableLoading = true;
    this.labEqDbsFacade.deleteTrade(id);
    this.updateLastModifiedDate();
  }

  onTradeDuplicateItem(item: LabEqItem) {
    const dto = item as LabEqTradeDto;
    // the trade has already been duplicated with a new id and a unique
    // "copy of XYZ" code, so we can just add it
    this.labEqDbsFacade.createTrade(dto);
    this.updateLastModifiedDate();
  }

  onCrewCreateItem(item: LabEqItem) {
    const updatedItem = item as LabEqCrewDto;
    updatedItem.databaseId = this.databaseId;

    this.labEqDbsFacade.createCrew(updatedItem);
    this.onCrewEditItem(updatedItem);
    this.updateLastModifiedDate();
  }

  onCrewUpdateItem(item: LabEqItem) {
    this.labEqDbsFacade.updateCrew(item as LabEqCrewDto);
    this.updateLastModifiedDate();
  }

  onCrewDeleteItem(id: string) {
    this.labEqDbsFacade.deleteCrewById(id);
    this.updateLastModifiedDate();
  }

  onCrewDuplicateItem(item: LabEqItem) {
    const dto = item as LabEqCrewDto;
    // the crew has already been duplicated with a new id and a unique
    // "copy of XYZ" code, so we can just add it
    this.labEqDbsFacade.createCrew(dto);
    this.updateLastModifiedDate();
  }

  onCrewEditItem(item: LabEqItem) {
    const id = item.id;
    const laborOrEquip = this.isEquipment ? "equipment" : "labor";
    this.router.navigate([laborOrEquip + "/crews/" + id]);
  }

  defaultColumnDisplayName(translocoKey: string, index: number) {
    return this.translation
      .translate("fieldDisplayNames.labEqRateTable." + translocoKey)
      .replace("[[index]]", (index + 1).toString());
  }

  onRateTableCreateItem(item: LabEqItem) {
    const rateTable = item as LabEqRateTableDto;
    rateTable.databaseId = this.databaseId;
    rateTable.baseRateColumns = [];
    rateTable.userRateColumns = [];

    this.createDefaultCustomRateColumns(rateTable, 3);
    this.createDefaultBaseRateColumns(rateTable, 2);

    this.labEqDbsFacade.createRateTable(rateTable);
    this.updateLastModifiedDate();
  }

  createDefaultCustomRateColumns(rateTable: LabEqRateTableDto, defaultColumns: number) {
    for (let index = 0; index < defaultColumns; index++) {
      const ur = new UserRateColumn();
      ur.id = FieldUtils.createGuidString();
      ur.name = this.defaultColumnDisplayName("userRate", index);
      //applyTo, sumTo and valueType is mandatory
      ur.applyTo = '';
      ur.sumTo = [];
      ur.valueType = LabEqUserRateColumnType.Amount;
      rateTable.userRateColumns.push(ur);
    }
  }

  createDefaultBaseRateColumns(rateTable: LabEqRateTableDto, defaultColumns: number) {
    for (let index = 0; index < defaultColumns; index++) {
      const br = new BaseRateColumn();
      br.id = FieldUtils.createGuidString();
      br.name = this.defaultColumnDisplayName("baseRate", index);
      rateTable.baseRateColumns.push(br);
    }
  }

  onRateTableUpdateItem(item: LabEqItem) {
    this.labEqDbsFacade.updateRateTable(item as LabEqRateTableDto);
    this.updateLastModifiedDate();
  }

  onRateTableDeleteItem(id: string) {
    this.labEqDbsFacade.deleteRateTableById(id);
    this.updateLastModifiedDate();
  }

  onRateTableDuplicateItem(item: LabEqItem) {
    // TODO: deleting a rate table means also deleting rateTableMembers, so there
    // is a bit of work to do here or maybe it should be done in the service itself?
  }

  onRateTableEditItem(item: LabEqItem) {
    const id = item.id;
    const laborOrEquip = this.isEquipment ? "equipment" : "labor";
    this.labEqDbsFacade.setSelectedRateTableId(id);
    this.router.navigate([laborOrEquip + "/ratetables/" + id]);
  }

  onBlendedRateTableCreate(item: LabEqItem) {
    const blendedRateTable = item as LabEqBlendedRateTableDto;
    blendedRateTable.databaseId = this.database?.id;

    this.labEqDbsFacade.createBlendedRateTable(blendedRateTable);
    this.updateLastModifiedDate();
  }

  onBlendedRateTableUpdate(item: LabEqItem) {
    this.labEqDbsFacade.updateBlendedRateTable(item as LabEqBlendedRateTableDto);
    this.updateLastModifiedDate();
  }

  onBlendedRateTableDelete(id: string) {
    this.labEqDbsFacade.deleteBlendedRateTableById(id);
    this.updateLastModifiedDate();
  }

  updateLastModifiedDate() {
    if (this.database) {
      this.database.lastModified = new Date();
      this.labEqDbsFacade.updateLabEqDb(this.database);
    }
  }

  selectedTableRow(table: LabEqDbTableDefinition) {
    if (table.tableType != this.crewsTable.tableType) {
      this.crewsTable.selectedRow = undefined;
    }
    if (table.tableType != this.blendTable.tableType) {
      this.blendTable.selectedRow = undefined
    }
    if (table.tableType != this.rateTablesTable.tableType) {
      this.rateTablesTable.selectedRow = undefined
    }
    if (table.tableType != this.tradesTable.tableType) {
      this.tradesTable.selectedRow = undefined
    }
  }

  onDatabaseNameChanged() {
    this.database.name = this.databaseNameLogic.value;
    this.labEqDbsFacade.updateLabEqDb(this.database);
    this.setBreadcrumbs();
  }

}
