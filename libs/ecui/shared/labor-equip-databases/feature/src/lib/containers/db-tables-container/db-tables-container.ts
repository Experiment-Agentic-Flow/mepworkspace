import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LabEqBlendedRateTableDto, LabEqCrewDto, LabEqDbDto, LabEqDbsFacade, LabEqRateTableDto, LabEqTradeDto, LabEqType } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { BreadcrumbItem, SnackbarService } from '@hcworkspace/ecui/ui-common';
import { TranslationLanguageChanged } from "@hcworkspace/ecui/utils-common";
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { LabEqItem } from '../../models/labeqitemrow';
import { LabEqDbTableDefinition, TableType } from '../../models/tables';

@Component({
  selector: 'twineworkspace-labeqdb-tables',
  templateUrl: './db-tables-container.html',
  styleUrls: ['./db-tables-container.scss']
})
export class LabEqDatabaseTablesContainer implements OnDestroy, OnInit {
  readonly breadcrumbItems: BreadcrumbItem[] = [];
  unsubscribe = new Subject<void>();
  featureRateTablesAndCrews = false;

  trades$ = this.labEqDbsFacade.allTrades$;
  tradesTable: LabEqDbTableDefinition;
  tradeTableType = TableType.trades;

  crews$ = this.labEqDbsFacade.allCrews$;
  crewsTable: LabEqDbTableDefinition;
  crewTableType = TableType.crews;

  rateTables$ = this.labEqDbsFacade.allRateTables$;
  rateTablesTable: LabEqDbTableDefinition;
  rateTableTableType = TableType.rateTables;

  blends$ = this.labEqDbsFacade.allBlendedRateTables$;
  blendTable: LabEqDbTableDefinition;
  blendTableType = TableType.blends;

  isEquipment = false;
  selectedDb:LabEqDbDto;

  private translationLanguageChanged: TranslationLanguageChanged;  

  constructor(
    private labEqDbsFacade: LabEqDbsFacade,
    private licenseFacade: LicenseFacade,
    private router: Router,
    private _snackbarService: SnackbarService,
    private translation: TranslocoService
  ) {
    if (this.licenseFacade) {
      this.licenseFacade.flagsLoaded$.pipe(takeUntil(this.unsubscribe)).subscribe(flagLoaded => {
        this.licenseFacade.featureFlagData$.pipe(takeUntil(this.unsubscribe)).subscribe(data => {
          if (flagLoaded && data != undefined) {
            this.featureRateTablesAndCrews = data.Twine_LaborRate ?? false;
          }
        });
      });
    }

    this.labEqDbsFacade.selectedDb$.pipe(takeUntil(this.unsubscribe)).subscribe(currentDb => {
      this.selectedDb = currentDb;
    });

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());

    this.languageChanged();

    this.isEquipment = this.parseLabEqType(this.router.url) === LabEqType.Equipment;
  }

  // come up with a better way?
  parseLabEqType(url: string): LabEqType {
    if (url && url.includes("/equipment/"))
      return LabEqType.Equipment;

    return LabEqType.Labor;
  }
  ngOnInit(): void {
    this.initTables();
    this.setBreadcrumbs();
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
      BreadcrumbItem.createRouteItem(this.translation.translate('labeq.databases.title'), '/labor/databases')
    );
    this.breadcrumbItems.push(
      BreadcrumbItem.createLabelItem(this.translation.translate(this.selectedDb.name))
    );
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
    this.translationLanguageChanged.destroy();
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
    dto.databaseId = this.selectedDb.id;

    this.labEqDbsFacade.createTrade(dto);
    this.updateLastModifiedDate();
  }

  onTradeUpdateItem(item: LabEqItem) {
    const dto = item as LabEqTradeDto;
    this.labEqDbsFacade.updateTrade(dto);
    this.updateLastModifiedDate();
  }

  onTradeDeleteItem(id: string) {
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
    updatedItem.databaseId = this.selectedDb.id;

    this.labEqDbsFacade.createCrew(updatedItem);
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

  onRateTableCreateItem(item: LabEqItem) {
    const updatedItem = item as LabEqRateTableDto;
    updatedItem.databaseId = this.selectedDb.id;

    this.labEqDbsFacade.createRateTable(updatedItem);
    this.updateLastModifiedDate();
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
    this.router.navigate([laborOrEquip + "/ratetable/" + id]);
  }  

  onBlendedRateTableCreate(item: LabEqItem) {
    const blendedRateTable = item as LabEqBlendedRateTableDto;
    blendedRateTable.databaseId = this.selectedDb.id;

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
    if(this.selectedDb) {
      this.selectedDb.lastModified = new Date();
      this.labEqDbsFacade.updateLabEqDb(this.selectedDb);
    }
  }

  selectedTableRow(table: LabEqDbTableDefinition) {
    if(table.tableType != this.crewsTable.tableType) {
      this.crewsTable.selectedRow = undefined;
    } 
    if(table.tableType != this.blendTable.tableType) {
      this.blendTable.selectedRow = undefined
    }  
    if(table.tableType != this.rateTablesTable.tableType) {
      this.rateTablesTable.selectedRow = undefined
    }  
    if(table.tableType != this.tradesTable.tableType) {
      this.tradesTable.selectedRow = undefined
    }
  }
}
