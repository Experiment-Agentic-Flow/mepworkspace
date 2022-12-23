import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LabEqBlendedRateTableDto, LabEqCrewDto, LabEqDbDto, LabEqDbsFacade, LabEqRateTableDto, LabEqTradeDto, LabEqType } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { SnackbarService } from '@hcworkspace/ecui/ui-common';
import { TranslationLanguageChanged } from "@hcworkspace/ecui/utils-common";
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { of, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { LabEqItem } from '../../models/labeqitemrow';
import { LabEqDbTableDefinition, TableType } from '../../models/tables';

@Component({
  selector: 'twineworkspace-labeqdb-tables',
  templateUrl: './db-tables-container.html',
  styleUrls: ['./db-tables-container.scss']
})
export class LabEqDatabaseTablesContainer implements OnDestroy, OnInit {
  unsubscribe = new Subject<void>();
  featureRateTablesAndCrews = false;

  trades$ = this.labEqDbsFacade.allTrades$;
  tradesTable: LabEqDbTableDefinition;
  tradeTableType = TableType.trades;

  crews$ = this.labEqDbsFacade.allCrews$;
  crewsTable: LabEqDbTableDefinition;
  crewTableType = TableType.crews;

  rateTables$ = of([]);
  rateTablesTable: LabEqDbTableDefinition;
  rateTableTableType = TableType.rateTables;

  blends$ = this.labEqDbsFacade.blendedRateTable$;
  blendTable: LabEqDbTableDefinition;
  blendTableType = TableType.blends;

  currentDbId: string;
  isEquipment = false;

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

    this.labEqDbsFacade.selectedDbId$.pipe(takeUntil(this.unsubscribe)).subscribe(currentDbId => {
      this.currentDbId = currentDbId;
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
  }

  initTables() {
    this.tradesTable = new LabEqDbTableDefinition(TableType.trades, this.translation, this._snackbarService);

    this.crewsTable = new LabEqDbTableDefinition(TableType.crews, this.translation, this._snackbarService);
    
    this.rateTablesTable = new LabEqDbTableDefinition(TableType.rateTables, this.translation, this._snackbarService);

    this.blendTable = new LabEqDbTableDefinition(TableType.blends, this.translation, this._snackbarService);
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
    this.translationLanguageChanged.destroy();
  }

  languageChanged() {
    // if you have an UI in this panel, update translated UI here
  }

  //
  // Vasi, all these methods that start with "On", can we change them to camelCase and start them with "on" instead?
  //
  onTradeCreateItem(item: LabEqItem) {
    const dto = item as LabEqTradeDto;
    dto.databaseId = this.currentDbId;

    this.labEqDbsFacade.createTrade(dto);
  }

  onTradeUpdateItem(item: LabEqItem) {
    const dto = item as LabEqTradeDto;
    this.labEqDbsFacade.updateTrade(dto);
  }

  onTradeDeleteItem(id: string) {
    this.labEqDbsFacade.deleteTrade(id);
  }

  onTradeDuplicateItem(item: LabEqItem) {
    const dto = item as LabEqTradeDto;
    // the trade has already been duplicated with a new id and a unique 
    // "copy of XYZ" code, so we can just add it
    this.labEqDbsFacade.createTrade(dto);
  }

  onCrewCreateItem(item: LabEqItem) {
    const updatedItem = item as LabEqCrewDto;
    updatedItem.databaseId = this.currentDbId;

    this.labEqDbsFacade.createCrew(updatedItem);
  }

  onCrewUpdateItem(item: LabEqItem) {
    this.labEqDbsFacade.updateCrew(item as LabEqCrewDto);
  }

  onCrewDeleteItem(id: string) {
    this.labEqDbsFacade.deleteCrewById(id);
  }

  onCrewDuplicateItem(item: LabEqItem) {
    const dto = item as LabEqCrewDto;
    // the crew has already been duplicated with a new id and a unique 
    // "copy of XYZ" code, so we can just add it
    this.labEqDbsFacade.createCrew(dto);
  }

  onCrewEditItem(item: LabEqItem) {
    const id = item.id;
    const laborOrEquip = this.isEquipment ? "equipment" : "labor"; 
    this.router.navigate([laborOrEquip + "/crews/" + id]);
  }

  onRateTableCreateItem(item: LabEqItem) {
    const updatedItem = item as LabEqRateTableDto;
    updatedItem.databaseId = this.currentDbId;

    //this.labEqDbsFacade.createRateTable(updatedItem);
  }

  onRateTableUpdateItem(item: LabEqItem) {
    //this.labEqDbsFacade.updateRateTable(item as LabEqRateTableDto);
  }

  onRateTableDeleteItem(id: string) {
    // TODO: deleting a rate table means also deleting rateTableMembers, so there
    // is a bit of work to do here or maybe it should be done in the service itself?
  }

  onRateTableDuplicateItem(item: LabEqItem) {
    // TODO: deleting a rate table means also deleting rateTableMembers, so there
    // is a bit of work to do here or maybe it should be done in the service itself?
  }

  onRateTableEditItem(item: LabEqItem) {
    const id = item.id;
    const laborOrEquip = this.isEquipment ? "equipment" : "labor"; 
    this.router.navigate([laborOrEquip + "/ratetable/" + id]);
  }  


  onTableToggleClicked(tableType: TableType) {
    let breakpoint = 0;
  }

  onBackToDbClicked() {
    const laborOrEquip = this.isEquipment ? "equipment" : "labor"; 
    this.router.navigate([laborOrEquip + "/databases"]);
  }  

  onBlendedRateTableCreate(item: LabEqItem) {
    const blendedRateTable = item as LabEqBlendedRateTableDto;
    blendedRateTable.databaseId = this.currentDbId;

    this.labEqDbsFacade.createBlendedRateTable(blendedRateTable);
  }

  onBlendedRateTableUpdate(item: LabEqItem) {
    this.labEqDbsFacade.updateBlendedRateTable(item as LabEqBlendedRateTableDto);
  }

  onBlendedRateTableDelete(id: string) {
    this.labEqDbsFacade.deleteBlendedRateTableById(id);
  }

  //RateTables
  onRateTableCreate(item: LabEqItem) {
    const rateTable = item as LabEqRateTableDto;
    rateTable.databaseId = this.currentDbId;

    this.labEqDbsFacade.createRateTable(rateTable);
  }

  onRateTableUpdate(item: LabEqItem) {
    this.labEqDbsFacade.updateRateTable(item as LabEqRateTableDto);
  }

  onRateTableDelete(id: string) {
    this.labEqDbsFacade.deleteRateTableById(id);
  }

  onSelectedRateTableIdChanged(id: string) {
    this.labEqDbsFacade.setSelectedRateTableId(id);
    this.router.navigate(["labor/ratetable/" + id]);
  }
}
