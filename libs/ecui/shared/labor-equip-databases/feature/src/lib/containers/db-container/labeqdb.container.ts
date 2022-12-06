import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { LabEqDbDto, LabEqDbsFacade } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { DropdownItem, MoreKeys, SnackbarService } from '@hcworkspace/ecui/ui-common';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { LabEqItem } from '../../models/labeqitemrow';
import { LabEqDbTableDefinition, TableId } from '../../models/tablels';
import { LabEquipHelper } from '../../utils/table.helper';

@Component({
  selector: 'twineworkspace-labeqdb-table',
  templateUrl: './labeqdb.container.html',
  styleUrls: ['./labeqdb.container.scss']
})
export class LabEqDatabasesContainer implements OnDestroy, OnInit {
  databases$ = this.labEqDbsFacade.databases$;
  unsubscribe = new Subject<void>();
  featureRateTablesAndCrews = false;
  databaseTable: LabEqDbTableDefinition;
  tableType = TableId.databases;
  
  codeLabel: string = "Code";
  nameLabel: string = "Name";
  lastModifiedLabel: string = "Last Modified";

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
    
  }
  ngOnInit(): void {
    this.initTables();
  }

  initTables() {
    this.databaseTable = new LabEqDbTableDefinition(TableId.databases, LabEquipHelper.createTableColumnInfos(TableId.databases, this.codeLabel, this.nameLabel, this.lastModifiedLabel), this.translation, this._snackbarService);
    this.loadMemberMoreMenuItems(this.databaseTable);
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

  OnCreateItem(item: LabEqItem) {
    this.labEqDbsFacade.createLabEqDb(item as LabEqDbDto);
  }

  OnUpdateItem(item: LabEqItem) {
    this.labEqDbsFacade.updateLabEqDb(item as LabEqDbDto);
  }

  OnDeleteItem(id: string) {
    this.labEqDbsFacade.deleteLabEqDb(id);
  }

  OnSelectedIdChanged(id: string) {
    this.labEqDbsFacade.setSelectedDbId(id);
    this.router.navigate(["labor/tables/" + id]);
  }
}
