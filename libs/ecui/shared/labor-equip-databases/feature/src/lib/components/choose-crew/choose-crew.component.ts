import { Component, OnInit, Output, EventEmitter, Input, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import {
  BaseRateColumn,
  LabEqCrewDto,
  LabEqDbDto,
  LabEqRateTableDto,
  LabEqRateTableMemberDto,
  LabEqTradeDto,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import {
  AutoCompleteComponent,
  ModalAdapterComponent,
  PrimaryButtonComponent,
  SearchProvider,
  SecondaryButtonComponent,
  SuggestionSelection,
  TextInputLogic,
} from '@hcworkspace/ecui/ui-common';
import { ChooseCrewState } from './choose-crew-state';
import { ChooseCrewResult } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';

import { TertiaryButtonComponent } from '@hcworkspace/ecui/ui-common';

@Component({
  selector: 'twineworkspace-choose-crew',
  templateUrl: './choose-crew.component.html',
  styleUrls: ['./choose-crew.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [AutoCompleteComponent, SecondaryButtonComponent, TertiaryButtonComponent, PrimaryButtonComponent],
})
export class ChooseCrewComponent implements OnInit, ModalAdapterComponent {
  @Input() id: string; // this is the HTML id of the containing twineworkspace-bs-component-modal

  crewCode: string;
  databaseName: string;
  rateTableName: string;
  columnName: string;

  @Output() confirmClicked = new EventEmitter<ChooseCrewResult>();
  @Output() cancelClicked = new EventEmitter();

  titleText: string;
  crewLabel: string;
  databaseLabel: string;
  rateTableLabel: string;
  rateTableColumnLabel: string;
  compositeRateLabel: string;
  crewRateLabel: string;
  clearAllFieldsButtonText: string;
  okButtonText: string;
  cancelButtonText: string;
  private _isCostLibraryAssignment = false;

  public state = new ChooseCrewState();

  //@ViewChild('autoCompleteCrew') autoCompleteCrew: AutoCompleteComponent;
  crewTextInputLogic = new TextInputLogic();
  crewSearchProvider = new SearchProvider();

  databaseTextInputLogic = new TextInputLogic();
  databaseSearchProvider = new SearchProvider();

  rateTableTextInputLogic = new TextInputLogic();
  rateTableSearchProvider = new SearchProvider();

  rateTableColumnTextInputLogic = new TextInputLogic();
  rateTableColumnSearchProvider = new SearchProvider();

  onlyCrewAssignabledMessage: string;

  constructor(private readonly translation: TranslocoService) {
    this.onlyCrewAssignabledMessage = translation.translate('labor.onlyCrewAssignabledMessage');
    this.titleText = translation.translate('labor.chooseCrew');
    this.crewLabel = translation.translate('labor.crew');
    this.databaseLabel = translation.translate('labor.database');
    this.rateTableLabel = translation.translate('labor.rateTable');
    this.rateTableColumnLabel = translation.translate('labor.rateTableColumn');
    this.compositeRateLabel = translation.translate('labor.compositeRate');
    this.crewRateLabel = translation.translate('labor.crewRate');
    this.clearAllFieldsButtonText = translation.translate('labor.clearAllFields');
    this.okButtonText = translation.translate('ok');
    this.cancelButtonText = translation.translate('cancel');
  }

  ngOnInit() {}

  init(costItem: { code: string; rateTableDatabaseId: string; rateTableName: string; rateTableColumnName: string }) {
    this.select(costItem?.code, costItem?.rateTableDatabaseId, costItem?.rateTableName, costItem?.rateTableColumnName);
  }

  set isCostLibraryAssignment(value: boolean) {
    const key = value ? 'labor.chooseCrew' : 'labor.chooseLabEqLabor';
    this.titleText = this.translation.translate(key);

    this._isCostLibraryAssignment = value;
  }

  get isCostLibraryAssignment(): boolean {
    return this._isCostLibraryAssignment;
  }

  select(crewCode: string = '', databaseId: string = '', rateTableName: string = '', rateTableColumnName: string = '') {
    const database = databaseId ? this.state.allDatabases.find((db) => db.id === databaseId) : undefined;
    const databaseName = database ? database.name : '';
    this.state.init(crewCode, databaseName, rateTableName, rateTableColumnName);
    this.showSelectedValues();
  }

  loadData(
    labEqDatabases: LabEqDbDto[],
    labEqTrades: LabEqTradeDto[],
    labEqCrews: LabEqCrewDto[],
    labEqLaborRateTables: LabEqRateTableDto[],
    labEqLaborRateTableMembers: LabEqRateTableMemberDto[],
    crewCode?: string
  ) {
    this.state.loadData(
      labEqDatabases ?? [],
      labEqTrades ?? [],
      labEqCrews ?? [],
      labEqLaborRateTables ?? [],
      labEqLaborRateTableMembers ?? []
    );

    if (crewCode != undefined) {
      this.crewCode = crewCode;
    } else {
      this.crewCode = this.state.selectedCrew ? this.state.selectedCrew.code : '';
    }

    this.databaseName = this.state.selectedDatabase ? this.state.selectedDatabase.name : '';
    this.rateTableName = this.state.selectedRateTable ? this.state.selectedRateTable.name : '';
    this.columnName = this.state.selectedColumn ? this.state.selectedColumn.name : '';

    this.crewSearchProvider.allItems = this.state.crews;
    this.crewSearchProvider.suggestions = this.state.crews;
    this.crewTextInputLogic.value = this.crewCode ?? '';

    this.databaseSearchProvider.allItems = this.state.allDatabases;
    this.databaseSearchProvider.suggestions = this.state.allDatabases;

    this.databaseTextInputLogic.value = this.databaseName ?? '';

    this.rateTableSearchProvider.allItems = this.state.rateTables;
    this.rateTableSearchProvider.suggestions = this.state.rateTables;
    this.rateTableTextInputLogic.value = this.rateTableName ?? '';

    this.rateTableColumnSearchProvider.allItems = this.state.selectedRateTable?.baseRateColumns ?? [];
    this.rateTableColumnSearchProvider.suggestions = this.state.selectedRateTable?.baseRateColumns ?? [];
    this.rateTableColumnTextInputLogic.value = this.columnName ?? '';
    this.getSessionDataAndLoadDialog();
  }

  getSessionDataAndLoadDialog() {
    const chooseCrewSelections: ChooseCrewResult = JSON.parse(sessionStorage.getItem('chooseCrewSelections'));
    if (chooseCrewSelections) {
      // we should not get the code
      chooseCrewSelections.crewCode = this.crewCode;
      this.select(
        chooseCrewSelections.crewCode,
        chooseCrewSelections.databaseId,
        chooseCrewSelections.rateTableName,
        chooseCrewSelections.rateTableColumnName
      );
    }
  }

  onClickedOk() {
    const databaseId = this.state.selectedDatabase?.id;
    const crewCode = this.state.selectedCrew?.code;
    const rateTableName = this.state.selectedRateTable?.name;
    const rateTableColumnName = this.state.selectedColumn?.name;
    const rate = this.state.compositeRate;
    const selectionResult = {
      databaseId: databaseId,
      crewCode: crewCode,
      rateTableName: rateTableName,
      rateTableColumnName: rateTableColumnName,
      rate: rate,
    };
    sessionStorage.setItem('chooseCrewSelections', JSON.stringify(selectionResult));
    this.confirmClicked.emit(selectionResult);
  }

  onClickedCancel() {
    this.cancelClicked.emit();
    this.getSessionDataAndLoadDialog();
  }

  onClickedClearAllFields() {
    this.state.setSelectedCrew(undefined);
    this.state.setSelectedDatabase(undefined);
    this.state.setSelectedRateTable(undefined);
    this.state.setSelectedColumn(undefined);
    this.showSelectedValues();

    this.crewSearchProvider.allItems = this.state.crews;
    this.crewSearchProvider.suggestions = this.state.crews;

    this.rateTableSearchProvider.allItems = this.state.rateTables;
    this.rateTableSearchProvider.suggestions = this.state.rateTables;

    this.rateTableColumnSearchProvider.allItems = this.state.rateTableColumns;
    this.rateTableColumnSearchProvider.suggestions = this.state.rateTableColumns;
  }

  showSelectedValues() {
    let crewCode = this.state.selectedCrew ? this.state.selectedCrew.code : '';
    let crewName = this.state.selectedCrew ? this.state.selectedCrew.name : '';
    let crewValue = crewCode;
    if (crewValue && crewName) {
      crewValue += ' ' + crewName;
    }

    this.crewSearchProvider.allItems = this.state.crews;
    this.crewSearchProvider.suggestions = this.state.crews;

    this.rateTableSearchProvider.allItems = this.state.rateTables;
    this.rateTableSearchProvider.suggestions = this.state.rateTables;

    this.rateTableColumnSearchProvider.allItems = this.state.rateTableColumns;
    this.rateTableColumnSearchProvider.suggestions = this.state.rateTableColumns;

    this.crewTextInputLogic.value = crewValue;
    this.databaseTextInputLogic.value = this.state.selectedDatabase ? this.state.selectedDatabase.name : '';
    this.rateTableTextInputLogic.value = this.state.selectedRateTable ? this.state.selectedRateTable.name : '';
    this.rateTableColumnTextInputLogic.value = this.state.selectedColumn ? this.state.selectedColumn.name : '';
  }

  onCrewSelected(selection: SuggestionSelection) {
    let crew = selection.suggestion as unknown as LabEqCrewDto;
    this.state.setSelectedCrew(crew);
  }

  onDatabaseSelected(selection: SuggestionSelection) {
    let database = selection.suggestion as unknown as LabEqDbDto;
    this.state.setSelectedDatabase(database);

    this.crewSearchProvider.allItems = this.state.crews;
    this.crewSearchProvider.suggestions = this.state.crews;

    this.rateTableSearchProvider.allItems = this.state.rateTables;
    this.rateTableSearchProvider.suggestions = this.state.rateTables;

    this.rateTableColumnSearchProvider.allItems = this.state.rateTableColumns;
    this.rateTableColumnSearchProvider.suggestions = this.state.rateTableColumns;

    this.showSelectedValues();
  }

  onRateTableSelected(selection: SuggestionSelection) {
    let rateTable = selection.suggestion as unknown as LabEqRateTableDto;
    this.state.setSelectedRateTable(rateTable);

    this.rateTableColumnSearchProvider.allItems = this.state.rateTableColumns;
    this.rateTableColumnSearchProvider.suggestions = this.state.rateTableColumns;

    this.showSelectedValues();
  }

  onRateTableColumnSelected(selection: SuggestionSelection) {
    let column = selection.suggestion as unknown as BaseRateColumn;
    this.state.setSelectedColumn(column);

    this.showSelectedValues();
  }
}
