import { Component, Input, Output, EventEmitter, OnInit } from "@angular/core"
import { TextInputLogic, TextInputLogicMode } from "../../../common/components/TextInputLogic"
import { AutoCompleteComponent } from "../../../common/components/AutoCompleteComponent"
import { ComboBoxComponent } from "../../../common/components/ComboBoxComponent"
import { TextInputComponent } from "../../../common/components/TextInputComponent"
import { CostItem } from "../../estimating/spreadsheet/data/CostItem"
import { CostType, CostTypeFlags } from "../../estimating/spreadsheet/data/CostType"
import { WbsItem } from "../../estimating/spreadsheet/data/WbsItem"
import { WbsType, WbsTypeFlags } from "../../estimating/spreadsheet/data/WbsType"
import { EstimateItem } from "../../estimating/spreadsheet/data/EstimateItem"

//import { RoleDto } from "common/dto/Role"
import { RoleServiceClient } from "../../../common/serviceClients/RoleServiceClient"
import { HttpErrorResponse } from "@angular/common/http"
import { throwError, Observable } from "rxjs"
import { catchError } from "rxjs/operators"
import { DataType } from 'wijmo/wijmo'
import { NameSearchType, SearchProvider, SuggestionSelection } from "../../../common/components/autoComplete/SearchProviders"
import { DataEntryLogic, DataEntryInfo } from "../../../common/components/DataEntryLogic"
import { SelectableMember } from "../../../common/components/DataEntryLogic"
import { ViewUtils } from "../../estimating/spreadsheet/view/ViewUtils"
import { DataEntryMode } from "../../estimating/spreadsheet/data/FieldInfo"
import { ItemRow } from "./CostLibraryComponent"
import { ColumnInfo } from '../../estimating/spreadsheet/view/ViewInfo'

@Component({
    // Below [] is required as attribute directive for the component to be used as table row, and isn't in other cases.
    // See https://angular.io/guide/attribute-directives
    selector: "item-form-item-row",
    templateUrl: "./ItemFormItemRowComponent.html",
    styleUrls: [
        "./ItemFormItemRowComponent.css"
    ]
})
export class ItemFormItemRowComponent implements OnInit {
    @Input() estimateItem: EstimateItem;
    @Input() itemRow: ItemRow;

    includeJcc = true;
    public dataEntryLogics: DataEntryLogic[] = [];
    public label: string;
    public iconName: string;
    public textInputLogicItemCode: TextInputLogic;

    get showDetails(): boolean {
        return this.itemRow.showDetails;
    }
    set showDetails(value: boolean) {
        this.itemRow.showDetails = value;
    }

    onExpandCollapseClick() {
        this.showDetails = !this.showDetails;
        this.itemRow.isSelected = true;
    }

    constructor() {
        this.label = "";
        this.iconName = "";
    }

    ngOnInit() {
        let estimateId = 0;

        if (this.estimateItem)
            estimateId = this.estimateItem.estimateId;

        if (this.estimateItem) {
            let entries: DataEntryInfo[] = [];
            let columnInfos = this.getColumnInfosForItem();

            columnInfos.forEach(column => {
                let entry = new DataEntryInfo(column.dataEntryMode, column.fieldName, column.dataType, column.fieldDisplayName, column.width, column.align, column.format);
                entries.push(entry);
            });

            // create the callback function for handling changes
            let valueChanged = (id: string, fieldName: string, newValue: any) => {
                if (this.estimateItem && this.estimateItem.estimate) {
                    if (fieldName == EstimateItem.nameof("costItems")) {
                        let selectedIds: number[] | number | undefined = undefined; // = newValue;
                        if (Array.isArray(newValue))
                            selectedIds = newValue;
                        else if (typeof newValue == "number")
                            selectedIds = [newValue];

                        if (selectedIds != undefined)
                            this.addOrRemoveCostTypes(selectedIds);
                    } else {
                        // regular fields
                        const oldValue = this.estimateItem.getFieldValue(fieldName);
                        if (oldValue != newValue) {
                            this.estimateItem.setFieldValue(fieldName, newValue);
                            this.estimateItem.estimate.updateToDbEstimate.updateItem(this.estimateItem, [fieldName], "", "edit");
                        }
                    }
                }
            };

            entries.forEach(entry => {
                const elementId = "item-" + this.estimateItem.id + "-" + entry.fieldName;

                if (entry.fieldName == EstimateItem.nameof("costItems")) {
                    const logic = new DataEntryLogic(elementId, undefined, entry, valueChanged);
                    logic.comboBoxSource = this.estimateItem.estimate ? this.estimateItem.estimate.costTypes.getAll() : [];
                    logic.checkBoxComboBoxSelectedIds = this.costTypeSelectedIds();

                    //logic.alwaysShowLabel = false;
                    this.dataEntryLogics.push(logic);
                } else {
                    // regular fields
                    let value = this.estimateItem.getFieldValue(entry.fieldName);

                    if (value == undefined) {
                        value = this.estimateItem.displayUndefinedOrNullAs(entry.fieldName, entry.dataType, value === null);
                    }

                    const logic = new DataEntryLogic(elementId, value, entry, valueChanged);

                    if (entry.fieldName == EstimateItem.nameof("itemCode")) {
                        this.textInputLogicItemCode = logic.textInputLogic;
                        this.textInputLogicItemCode.validatorKey = () => this.validateItemCodeOnKey();
                        this.textInputLogicItemCode.validatorBlur = () => this.validateItemCodeOnBlur();
                    }

                    //logic.alwaysShowLabel = false;
                    this.dataEntryLogics.push(logic);
                }
            });
        }
    }

    // TODO: Make it static if CostLibraryEditItem is the only one
    getColumnInfosForItem(): ColumnInfo[] {
        let columnInfos: ColumnInfo[] = [];
        const viewInfoName = "CostLibraryEditItem";
        const viewInfo = ViewUtils.getMockViewInfo(viewInfoName);
        if (viewInfo)
            columnInfos = viewInfo.columns;

        return columnInfos;
    }

    validateItemCodeOnKey(): boolean {
        const itemCode = this.textInputLogicItemCode.value;
        let errorCode = "";

        if (itemCode && !itemCode.isAlphaNumericSpecials()) {
            errorCode = "FieldDataError_FieldMustBeSpecial";
        }

        this.textInputLogicItemCode.errorCode = errorCode;
        return errorCode == "";
    }

    validateItemCodeOnBlur(): boolean {
        const itemCode = this.textInputLogicItemCode.value;
        let errorCode = "";
        let errorArgs = {};


        // check if code is unique
        if (this.estimateItem && this.estimateItem.estimate) {
            let found = this.estimateItem.estimate.estimateItems.firstOrDefault(ei => ei.itemCode == itemCode);
            if (found) {
                errorCode = "FieldDataError_NameAlreadyExists"; // TODO: need a way to specifiy the field name, in an i18n way
                errorArgs = { assetType: "Cost Library Item" }; // TODO: i18n
            }
        }

        this.textInputLogicItemCode.errorCode = errorCode;
        this.textInputLogicItemCode.errorArgs = errorArgs;
        return errorCode == "";
    }


    costTypeSelectedIds(): number[] {
        const usedCostTypes: CostType[] = [];
        const selectedIds: number[] = [];

        if (this.estimateItem && this.estimateItem.estimate) {
            this.estimateItem.costItems.forEach(ci => {
                if (ci.costType)
                    usedCostTypes.push(ci.costType);
            });

            this.estimateItem.estimate.costTypes.forEach(ct => {
                const inUse = usedCostTypes.firstOrDefault(ctUsed => ct == ctUsed);
                if (inUse)
                    selectedIds.push(ct.id);
            });
        }

        return selectedIds;
    }

    addOrRemoveCostTypes(selectedIds: number[]): void {
        const estimate = this.estimateItem.estimate;

        if (estimate) {
            let costTypesToAdd: CostType[] = [];
            let costItemsToRemove: CostItem[] = [];
            let unSelectedIds: number[] = [];

            estimate.costTypes.forEach(costType => {
                if (selectedIds.findIndex(costTypeId => costTypeId == costType.id) >= 0) {
                    costTypesToAdd.push(costType);
                } else {
                    unSelectedIds.push(costType.id);
                }
            });


            this.estimateItem.costItems.forEach(costItem => {
                if (costItem.costType != undefined) {
                    // remove if already in add list
                    costTypesToAdd.remove(costItem.costType);

                    /* is the costType in the unselected list?  In so, remove it */
                    if (unSelectedIds.findIndex(costTypeId => costTypeId == costItem.costTypeId) >= 0) {
                        costItemsToRemove.push(costItem);
                    }
                }
            });

            costTypesToAdd.forEach(costType => {
                this.estimateItem.createCostItem(costType);
            });

            // TODO: add warning
            costItemsToRemove.forEach(costItem => {
                costItem.isDeleted = true;
                estimate.updateToDbEstimate.updateItem(costItem, [CostItem.nameof("isDeleted")], "", "FormEdit");
                this.estimateItem.costItems.removeById(costItem.id);
            });

            this.itemRow.loadItemRowCostItems();
        }
    }
}
