import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LabEqDbDto, LabEqDbsFacade } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { ConfirmModalData, SnackbarService } from '@hcworkspace/ecui/ui-common';
import { TranslationLanguageChanged } from "@hcworkspace/ecui/utils-common";
import { TranslocoService } from '@jsverse/transloco';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { LabEqItem } from '../../models/lab-eq-item.interface';
import { LabEqDbTableDefinition, TableType } from '../../models/tables';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TitleBarMode, TitleBarService } from '@hcworkspace/ecui/ui-common';
import { LabEqType } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { cloneDeep } from 'lodash';
import { LabEqDbTableComponent } from '../../components/labeq-db-table/labeq-db-table.component';

@Component({
  selector: 'twineworkspace-labeqdb-table',
  templateUrl: './labeqdb.container.html',
  styleUrls: ['./labeqdb.container.scss'],
  imports: [LabEqDbTableComponent]
})
export class LabEqDatabasesContainer implements OnDestroy, OnInit {
  //databases$ = this.labEqDbsFacade.databases$;
  databases: LabEqDbDto[] = [];
  unsubscribe = new Subject<void>();
  featureRateTablesAndCrews = false;
  databaseTable: LabEqDbTableDefinition;
  tableType = TableType.databases;
  databaseDeleteConfirmModalData: ConfirmModalData;
  labEqType = LabEqType.Labor;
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

    this.labEqType = this.router.url.includes("labor/databases") ? LabEqType.Labor : LabEqType.Equipment;

    this.labEqDbsFacade.databases$.subscribe(dtos => {
      dtos = cloneDeep(dtos);
      this.databases = dtos.filter(dto => dto.type == this.labEqType);
    });

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());

    this.languageChanged();
  }

  setupTitleBarItem() {
    const typeKeyPart = this.labEqType == LabEqType.Labor ? "labor" : "equip";
    const title = this.translation.translate("labeq.databases." + typeKeyPart + ".title");
    this.titleBarService.titleBarMode = TitleBarMode.Name;
    this.titleBarService.setTitleBarItem({name: title, id: ""});
  }

  ngOnInit(): void {
    this.initTables();
    this.loadDatabaseDeleteConfirmModalData();
  }

  initTables() {
    this.databaseTable = new LabEqDbTableDefinition(TableType.databases, this.translation, this._snackbarService);
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
    this.titleBarService.clear();
    this.translationLanguageChanged.destroy();
  }

  languageChanged() {
    this.setupTitleBarItem();
    if (this.databaseTable) {
      this.databaseTable.languageChanged();
    }
  }

  onCreateItem(item: LabEqItem) {
    this.labEqDbsFacade.createLabEqDb(cloneDeep(item as LabEqDbDto));
    this.onEditItem(item);
  }

  onUpdateItem(item: LabEqItem) {
    this.labEqDbsFacade.updateLabEqDb(cloneDeep(item as LabEqDbDto));
  }

  onDeleteItem(id: string) {
    this.labEqDbsFacade.deleteLabEqDb(id);
  }

  onDuplicateItem(item: LabEqItem) {
    // TODO: duplicate
    // Note that the passed in 'item' has the new 'name' for the duplicated database, as well as the new 'id'.
    // We need to add code to create the new database record on the service/facade, as well as all the trades, crews, rate tables, to their respective services/facades.
  }

  onEditItem(item: LabEqItem) {
    const id = item.id;
    this.labEqDbsFacade.setSelectedDbId(id);
    this.router.navigate(["labor/tables/" + id]);
  }

  loadDatabaseDeleteConfirmModalData() {
    const data = new ConfirmModalData();
    data.width = '500px';

    data.title = this.translation.translate('labeqdbs.modalPopup.deleteConfirmationTitle');
    data.paragraphs = [
      this.translation.translate('labeqdbs.modalPopup.deleteConfirmationDescription'),
    ];

    const keywordToType = this.translation.translate("labeqdbs.modalPopup.keywordToType");
    data.confirmText = keywordToType;
    data.inputLabel = this.translation.translate('labeqdbs.modalPopup.deleteText', {
      keywordToType: keywordToType,
    });

    data.cancelText = this.translation.translate('cancel');
    data.okText = this.translation.translate('delete');
    this.databaseDeleteConfirmModalData = data;
  }

}
