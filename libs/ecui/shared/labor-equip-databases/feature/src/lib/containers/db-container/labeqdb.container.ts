import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LabEqDbDto, LabEqDbsFacade } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { ConfirmModalData, SnackbarService } from '@hcworkspace/ecui/ui-common';
import { TranslationLanguageChanged } from "@hcworkspace/ecui/utils-common";
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { LabEqItem } from '../../models/labeqitemrow';
import { LabEqDbTableDefinition, TableType } from '../../models/tables';

@Component({
  selector: 'twineworkspace-labeqdb-table',
  templateUrl: './labeqdb.container.html',
  styleUrls: ['./labeqdb.container.scss']
})
export class LabEqDatabasesContainer implements OnDestroy, OnInit {
  //databases$ = this.labEqDbsFacade.databases$;
  databases: LabEqDbDto[] = [];
  unsubscribe = new Subject<void>();
  featureRateTablesAndCrews = false;
  databaseTable: LabEqDbTableDefinition;
  tableType = TableType.databases;
  databaseDeleteConfirmModalData: ConfirmModalData;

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

    this.labEqDbsFacade.databases$.subscribe(dtos => {
      this.databases = dtos;
    });

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());

    this.languageChanged();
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
    this.translationLanguageChanged.destroy();    
  }

  languageChanged() {
    if (this.databaseTable)
      this.databaseTable.languageChanged();
  }

  onCreateItem(item: LabEqItem) {
    this.labEqDbsFacade.createLabEqDb(item as LabEqDbDto);
    this.onEditItem(item);
  }

  onUpdateItem(item: LabEqItem) {
    this.labEqDbsFacade.updateLabEqDb(item as LabEqDbDto);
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

      data.title = this.translation.translate('libraries.costLibraries.view.modalPopup.deleteConfirmationTitle');
      data.paragraphs = [
        this.translation.translate('libraries.costLibraries.view.modalPopup.deleteConfirmationDescription'),
      ];

      const keywordToType = this.translation.translate("libraries.costLibraries.view.modalPopup.keywordToType");
      data.confirmText = keywordToType;
      data.inputLabel = this.translation.translate('libraries.costLibraries.view.modalPopup.deleteText', {
        keywordToType: keywordToType,
      });

      data.cancelText = this.translation.translate('cancel');
      data.okText = this.translation.translate('delete');
      this.databaseDeleteConfirmModalData = data;
  }

}
