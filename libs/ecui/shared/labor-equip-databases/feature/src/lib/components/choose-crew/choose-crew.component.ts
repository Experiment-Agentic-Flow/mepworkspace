import { Component, OnInit, Output, EventEmitter, Input, OnDestroy, ViewChild } from '@angular/core';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { TranslocoService } from '@ngneat/transloco';
import { BaseRateColumn, LabEqCrewDto, LabEqDbDto, LabEqRateTableDto } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { AutoCompleteComponent, SearchProvider, SuggestionSelection, TextInputLogic, TextInputLogicMode } from '@hcworkspace/ecui/ui-common';
import { ChooseCrewState } from './choose-crew-state';

@Component({
  selector: 'twineworkspace-choose-crew',
  templateUrl: './choose-crew.component.html',
  styleUrls: ['./choose-crew.component.scss']
})
export class ChooseCrewComponent implements OnInit, OnDestroy {

  @Input() id: string; // this is the HTML id of the containing twineworkspace-bs-component-modal
  @Input() estimateItem: EstimateItem;
  @Input() crewCode: string;
  @Input() crews: LabEqCrewDto[];
  @Input() databaseName: string;
  @Input() databases: LabEqDbDto[];
  @Input() rateTableName: string;
  @Input() rateTables: LabEqRateTableDto[];
  @Input() columnName: string;
  @Input() columns: string[];

  @Output() onClickOK = new EventEmitter<EstimateItem>();
  @Output() onClickCancel = new EventEmitter();

  private titleText = "Choose Crew";
  private crewLabel = "Labor Crew";
  private databaseLabel = "Labor Database";
  private rateTableLabel = "Labor Rate Table";
  private rateTableColumnLabel = "Labor Rate Table Column";
  private compositeRateLabel = "Labor Composite Rate";
  private crewRateLabel = "Labor Crew Rate";
  private clearAllFieldsButtonText = "Clear All Fields";
  private okButtonText = "OK";
  private cancelButtonText = "Cancel";

  state = new ChooseCrewState();

  //@ViewChild('autoCompleteCrew') autoCompleteCrew: AutoCompleteComponent;
  crewTextInputLogic = new TextInputLogic();
  crewSearchProvider = new SearchProvider();

  databaseTextInputLogic = new TextInputLogic();
  databaseSearchProvider = new SearchProvider();

  rateTableTextInputLogic = new TextInputLogic();
  rateTableSearchProvider = new SearchProvider();

  rateTableColumnTextInputLogic = new TextInputLogic();
  rateTableColumnSearchProvider = new SearchProvider();

  constructor(
    private readonly translation: TranslocoService,
  ) {
    this.titleText = translation.translate("labor.chooseCrew");
    this.crewLabel = translation.translate("labor.crew");
    this.databaseLabel = translation.translate("labor.database");
    this.rateTableLabel = translation.translate("labor.rateTable");
    this.rateTableColumnLabel = translation.translate("labor.rateTableColumn");
    this.compositeRateLabel = translation.translate("labor.compositeRate");
    this.crewRateLabel = translation.translate("labor.crewRate");
    this.clearAllFieldsButtonText = translation.translate("labor.clearAllFields");
    this.okButtonText = translation.translate("ok");
    this.cancelButtonText = translation.translate("cancel");

    //TODO: replace these with code that sets the state properties with data from the inputs of this component
    this.state.loadMockData();
    this.crewCode = this.state.selectedCrew ? this.state.selectedCrew.code : "";
    this.databaseName = this.state.selectedDatabase ? this.state.selectedDatabase.name : "";
    this.rateTableName = this.state.selectedRateTable ? this.state.selectedRateTable.name : "";
    this.columnName = this.state.selectedColumn ? this.state.selectedColumn.name : "";

    this.crewSearchProvider.allItems = this.state.crews;
    this.crewSearchProvider.suggestions = this.state.crews;
    this.crewTextInputLogic.value = this.crewCode ?? "";

    this.databaseSearchProvider.allItems = this.state.databases;
    this.databaseSearchProvider.suggestions = this.state.databases;
    this.databaseTextInputLogic.value = this.databaseName ?? "";

    this.rateTableSearchProvider.allItems = this.state.rateTables;
    this.rateTableSearchProvider.suggestions = this.state.rateTables;
    this.rateTableTextInputLogic.value = this.rateTableName ?? "";

    this.rateTableColumnSearchProvider.allItems = this.state.selectedRateTable.baseRateColumns;
    this.rateTableColumnSearchProvider.suggestions = this.state.selectedRateTable.baseRateColumns;
    this.rateTableColumnTextInputLogic.value = this.columnName ?? "";
  }

  ngOnInit() {
  }

  ngOnDestroy() {
  }

  clickedOk() {
    this.onClickOK.emit(this.estimateItem);
  }

  clickedCancel() {
    this.onClickCancel.emit();
  }

  clickedClearAllFields() {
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
    let crewCode = this.state.selectedCrew ? this.state.selectedCrew.code : "";
    let crewName = this.state.selectedCrew ? this.state.selectedCrew.name : "";
    let crewValue = crewCode;
    if (crewValue && crewName) {
      crewValue += " " + crewName;
    }

    this.crewTextInputLogic.value = crewValue;
    this.databaseTextInputLogic.value = this.state.selectedDatabase ? this.state.selectedDatabase.name : "";
    this.rateTableTextInputLogic.value = this.state.selectedRateTable ? this.state.selectedRateTable.name : "";
    this.rateTableColumnTextInputLogic.value = this.state.selectedColumn ? this.state.selectedColumn.name : "";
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