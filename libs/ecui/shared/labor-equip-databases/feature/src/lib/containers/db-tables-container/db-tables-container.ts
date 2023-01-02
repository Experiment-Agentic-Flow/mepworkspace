import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { LabEqBlendedRateTableDto, LabEqCrewDto, LabEqDbDto, LabEqDbsFacade, LabEqTradeDto, LabEqRateTableDto } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { DropdownItem, MoreKeys, SnackbarService, TitleBarMode, TitleBarService } from '@hcworkspace/ecui/ui-common';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { of, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { LabEqItem } from '../../models/labeqitemrow';
import { LabEqDbTableDefinition, TableId } from '../../models/tables';
import { TablesHelper } from '../../utils/table.helper';
import { LabEqRateTable } from '../labeqratetable/labeqratetable-viewrec-manager';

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
  tradeTableType = TableId.trades;

  crews$ = this.labEqDbsFacade.allCrews$;
  crewsTable: LabEqDbTableDefinition;
  crewsTableType = TableId.crews;

  rates$ = this.labEqDbsFacade.allRatetables$;
  rateTable: LabEqDbTableDefinition;
  rateTableType = TableId.rateTables;

  blends$ = this.labEqDbsFacade.blendedRateTable$;
  blendTable: LabEqDbTableDefinition;
  blendTableType = TableId.blends;

  currentDbId: string;

  codeLabel: string = "Code";
  nameLabel: string = "Name";
  lastModifiedLabel: string = "Last Modified";
  database: LabEqDbDto;

  constructor(
    private labEqDbsFacade: LabEqDbsFacade,
    private titleBarService: TitleBarService,
    private licenseFacade: LicenseFacade,
    private _snackbarService: SnackbarService,
    private translation: TranslocoService,
    private router: Router,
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
      if (currentDbId) {
        this.labEqDbsFacade.databases$.subscribe(dbs => {
          this.database = dbs.firstOrDefault(db => db.id == currentDbId);
          if (this.database) {
            this.titleBarService.titleBarMode = TitleBarMode.LabEqDatabase;
            this.titleBarService.setTitleBarItem(this.database);
          }
        });
      }
    });

  }
  ngOnInit(): void {
    this.initTables();
  }

  initTables() {
    this.tradesTable = new LabEqDbTableDefinition(TableId.trades, TablesHelper.createTableColumnInfos(TableId.trades, this.codeLabel, this.nameLabel, this.lastModifiedLabel), this.translation, this._snackbarService);
    this.loadMemberMoreMenuItems(this.tradesTable);

    this.crewsTable = new LabEqDbTableDefinition(TableId.crews, TablesHelper.createTableColumnInfos(TableId.trades, this.codeLabel, this.nameLabel, this.lastModifiedLabel), this.translation, this._snackbarService);
    this.loadMemberMoreMenuItems(this.crewsTable);

    this.rateTable = new LabEqDbTableDefinition(TableId.rateTables, TablesHelper.createTableColumnInfos(TableId.trades, this.codeLabel, this.nameLabel, this.lastModifiedLabel), this.translation, this._snackbarService);
    this.loadMemberMoreMenuItems(this.rateTable);

    
    this.blendTable = new LabEqDbTableDefinition(TableId.blends, TablesHelper.createTableColumnInfos(TableId.trades, this.codeLabel, this.nameLabel, this.lastModifiedLabel), this.translation, this._snackbarService);
    this.loadMemberMoreMenuItems(this.blendTable);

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

  ngOnDestroy(): void {
    this.unsubscribe.next();
    if (this.titleBarService.titleBarMode === TitleBarMode.LabEqDatabase)
      this.titleBarService.clear();
  }

  OnTradeCreateItem(item: LabEqItem) {
    const updatedItem = item as LabEqTradeDto;
    updatedItem.databaseId = this.currentDbId;

    this.labEqDbsFacade.createTrade(updatedItem);
  }

  OnTradeUpdateItem(item: LabEqItem) {
    this.labEqDbsFacade.updateTrade(item as LabEqTradeDto);
  }

  OnTradeDeleteItem(id: string) {
    this.labEqDbsFacade.deleteTrade(id);
  }

  OnCrewCreateItem(item: LabEqItem) {
    const updatedItem = item as LabEqCrewDto;
    updatedItem.databaseId = this.currentDbId;

    this.labEqDbsFacade.createCrew(updatedItem);
  }

  OnCrewUpdateItem(item: LabEqItem) {
    this.labEqDbsFacade.updateCrew(item as LabEqCrewDto);
  }

  OnCrewDeleteItem(id: string) {
    this.labEqDbsFacade.deleteCrewById(id);
  }

  OnBlendedRateTableCreate(item: LabEqItem) {
    const blendedRateTable = item as LabEqBlendedRateTableDto;
    blendedRateTable.databaseId = this.currentDbId;

    this.labEqDbsFacade.createBlendedRateTable(blendedRateTable);
  }

  OnBlendedRateTableUpdate(item: LabEqItem) {
    this.labEqDbsFacade.updateBlendedRateTable(item as LabEqBlendedRateTableDto);
  }

  OnBlendedRateTableDelete(id: string) {
    this.labEqDbsFacade.deleteBlendedRateTableById(id);
  }

  //Ratetables
  OnRatetableCreate(item: LabEqItem) {
    const ratetable = item as LabEqRateTableDto;
    ratetable.databaseId = this.currentDbId;

    this.labEqDbsFacade.createRatetable(ratetable);
  }

  OnRatetableUpdate(item: LabEqItem) {
    this.labEqDbsFacade.updateRatetable(item as LabEqRateTableDto);
  }

  OnRatetableDelete(id: string) {
    this.labEqDbsFacade.deleteRatetableById(id);
  }

  OnSelectedRatetableIdChanged(id: string) {
    this.labEqDbsFacade.setSelectedRatetableId(id);
    this.router.navigate(["labor/ratetable/" + id]);
  }
}
