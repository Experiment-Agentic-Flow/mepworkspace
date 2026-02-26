import { Component, Input, Output, EventEmitter, OnInit } from "@angular/core";
import { TranslocoService, TranslocoDirective } from "@jsverse/transloco";
import { AutoCompleteComponent, NameSearchProvider, TextInputComponent, TextInputLogic, TextInputLogicMode, TextInputValidator, TitleBarService } from "@hcworkspace/ecui/ui-common";
import { FocusHelper } from "@hcworkspace/ecui/utils-common";
import { LabEqRateTableDto, LabEqType } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { LabEqRateTable } from "../labeqratetable-viewrec-manager";
import { FormsModule } from "@angular/forms";

@Component({
  selector: "twineworkspace-labeq-rate-table-info",
  templateUrl: "./labeq-rate-table-info-component.html",
  styleUrls: ["./labeq-rate-table-info-component.scss"],
  imports: [TranslocoDirective, TextInputComponent, AutoCompleteComponent, FormsModule]
})

export class LabEqRateTableInfoComponent implements OnInit {

    rateTableNameLogic = new TextInputLogic();
    multiplierLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);
    currencyLogic = new TextInputLogic();
    readonly maxLengthRateTableName = LabEqRateTableDto.constraints.name.maxLength;
    readonly notesMaxLength = LabEqRateTableDto.constraints?.notes.maxLength;
    currencyList = [{ id: "1", name: "USD" }];
    public currencySearchProvider = new NameSearchProvider<any>();
    readonly rateTableNameInputId = "rate-table-name";

    private focusHelper = new FocusHelper();

    @Input() id: string;
    @Input() labEqRateTable: LabEqRateTable = new LabEqRateTable(new LabEqRateTableDto(), "", LabEqType.Labor);
    @Input() allLabEqRateTableData: LabEqRateTableDto[] = [];

    @Output() updateEmitter: EventEmitter<LabEqRateTable> = new EventEmitter<LabEqRateTable>();

    constructor(
        public readonly titleBarService: TitleBarService,
        public translation: TranslocoService,
    ) {
        this.rateTableNameLogic.validatorKey = () => TextInputValidator.validateMaxLength(this.rateTableNameLogic, this.maxLengthRateTableName );
        this.rateTableNameLogic.validatorBlur = () => TextInputValidator.validateRequired(this.rateTableNameLogic);
        this.currencySearchProvider.setItems(this.currencyList);
        this.currencySearchProvider.suggestions = this.currencyList;
        this.currencyLogic.value = this.currencyList[0].name;
    }

    ngOnInit() {
        if (this.labEqRateTable) {
            this.rateTableNameLogic.setInitialValue(this.labEqRateTable.name);
            this.labEqRateTable.currency = this.currencyLogic.value;
            if (this.labEqRateTable.multiplier) {
                this.multiplierLogic.setInitialValue(this.labEqRateTable.multiplier);
            }
            this.labEqRateTable.notes = this.labEqRateTable.notes ?? "";
        }
    }

    changeRateTableName() {
        const existsErrorCode = "nameAlreadyExists2";
        const newName = this.rateTableNameLogic.value.trim();

        const duplicateName = this.allLabEqRateTableData.some((rt) => rt.name == newName && rt.id != this.labEqRateTable.id);
        if (duplicateName) {
            this.rateTableNameLogic.errorCode = existsErrorCode;
        } else if (this.rateTableNameLogic.errorCode == existsErrorCode) {
            this.rateTableNameLogic.errorCode = "";
        }

        if (this.rateTableNameLogic.hasValue && !this.rateTableNameLogic.errorCode) {
            this.labEqRateTable.name = newName;
            this.titleBarService.updateTitleBarItemName(this.labEqRateTable.labEqRateTableDto.id, this.labEqRateTable.labEqRateTableDto.name);
            this.labEqRateTable.labEqRateTableDto.lastModified = new Date();
           this.updateRateTableModel();
        }
    }

    onRateTableMultiplierChange() {
        const multiplier = +this.multiplierLogic.value.trim();
        if (this.multiplierLogic.hasValue && !this.multiplierLogic.errorCode) {
            this.labEqRateTable.multiplier = multiplier;
            this.updateRateTableModel();
        }
    }


    beginEditRateTableName() {
        this.focusHelper.requestFocusAndSelectOnId(this.rateTableNameInputId);
        this.focusHelper.setFocusOnPendingId();
    }

    onCurrencySelected() { }
    onCurrencyEntered() { }

    updateRateTableModel(){
        this.updateEmitter.emit(this.labEqRateTable);
    }
}
