import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { LabEqCrewDto, LabEqDbDto, LabEqDbsFacade, LabEqTradeDto } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { DropdownItem, MoreKeys, SnackbarService } from '@hcworkspace/ecui/ui-common';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { of, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { LabEqItem } from '../../models/labeqitemrow';
import { LabEqDbTableDefinition, TableId } from '../../models/tablels';
import { LabEquipHelper } from '../../utils/table.helper';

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

  rates$ = of([]);
  rateTable: LabEqDbTableDefinition;
  rateTableType = TableId.rateTables;

  blends$ = of([]);
  blendTable: LabEqDbTableDefinition;
  blendTableType = TableId.blends;

  currentDbId: string;

  codeLabel: string = "Code";
  nameLabel: string = "Name";
  lastModifiedLabel: string = "Last Modified";

  constructor(
    private labEqDbsFacade: LabEqDbsFacade,
    private licenseFacade: LicenseFacade,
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

  }
  ngOnInit(): void {
    this.initTables();
  }

  initTables() {
    this.tradesTable = new LabEqDbTableDefinition(TableId.trades, LabEquipHelper.createTableColumnInfos(TableId.trades, this.codeLabel, this.nameLabel, this.lastModifiedLabel), this.translation, this._snackbarService);
    this.loadMemberMoreMenuItems(this.tradesTable);

    this.crewsTable = new LabEqDbTableDefinition(TableId.crews, LabEquipHelper.createTableColumnInfos(TableId.trades, this.codeLabel, this.nameLabel, this.lastModifiedLabel), this.translation, this._snackbarService);
    this.loadMemberMoreMenuItems(this.crewsTable);

    this.rateTable = new LabEqDbTableDefinition(TableId.rateTables, LabEquipHelper.createTableColumnInfos(TableId.trades, this.codeLabel, this.nameLabel, this.lastModifiedLabel), this.translation, this._snackbarService);
    this.loadMemberMoreMenuItems(this.rateTable);

    
    this.blendTable = new LabEqDbTableDefinition(TableId.blends, LabEquipHelper.createTableColumnInfos(TableId.trades, this.codeLabel, this.nameLabel, this.lastModifiedLabel), this.translation, this._snackbarService);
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

    this.labEqDbsFacade.createLabEqCrew(updatedItem);
  }

  OnCrewUpdateItem(item: LabEqItem) {
    this.labEqDbsFacade.updateLabEqCrew(item as LabEqCrewDto);
  }

  OnCrewDeleteItem(id: string) {
    this.labEqDbsFacade.deleteLabEqCrewById(id);
  }
}
