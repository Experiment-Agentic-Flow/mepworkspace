import { Component, Input, Output, EventEmitter, OnInit } from "@angular/core";
import { TextInputLogic, TextInputLogicMode } from "../../../common/components/TextInputLogic";
import { AutoCompleteComponent } from "../../../common/components/AutoCompleteComponent";
import { ComboBoxComponent } from "../../../common/components/ComboBoxComponent";
import { TextInputComponent } from "../../../common/components/TextInputComponent";
import { CostItem } from "../../estimating/spreadsheet/data/CostItem";
import { CostType, CostTypeFlags } from "../../estimating/spreadsheet/data/CostType";
import { WbsItem } from "../../estimating/spreadsheet/data/WbsItem";
import { WbsType, WbsTypeFlags } from "../../estimating/spreadsheet/data/WbsType";
import { EstimateItem } from "../../estimating/spreadsheet/data/EstimateItem";

//import { RoleDto } from "../../../common/dto/Role";
import { RoleServiceClient } from "../../../common/serviceClients/RoleServiceClient";
import { HttpErrorResponse } from "@angular/common/http";
import { throwError, Observable } from "rxjs";
import { catchError } from "rxjs/operators";
import { DataType } from 'wijmo/wijmo';
import { NameSearchType, SearchProvider, SuggestionSelection } from "../../../common/components/autoComplete/SearchProviders"
import { DataEntryLogic, DataEntryInfo } from "../../../common/components/DataEntryLogic";
import { ViewUtils } from "../../estimating/spreadsheet/view/ViewUtils";
import { DataEntryMode } from "../../estimating/spreadsheet/data/FieldInfo";
import { ColumnInfo } from '../../estimating/spreadsheet/view/ViewInfo'

@Component({
    selector: "item-form-cost-row", // [] is required in selector for the component to be used as table row
    templateUrl: "./ItemFormCostRowComponent.html",
    styleUrls: [
        "./ItemFormCostRowComponent.css"
    ]
})
export class ItemFormCostRowComponent implements OnInit {
    @Input() costItem: CostItem;
    @Input() estimateItem: EstimateItem;

    //numberWidth = 150;
    //unitWidth = 150;
    //jccWidth = 200;
    includeJcc = true;

    public jobCostWbsItems: WbsItem[] = [];
    public dataEntryLogics: DataEntryLogic[] = [];
    public label: string;
    public iconName: string;
    private _prodUnits: { id: number, name: string }[];

    // Commented client out before test can mock it
    constructor(
        /*private readonly _serviceClient: RoleServiceClient*/) {

        this.label = "";
        this.iconName = "";
        this._prodUnits = [];
    }

    ngOnInit() {
        let jccWbsType: WbsType | undefined = undefined;

        // deal with prodUnits and JobCostCategory which require special handling
        if (this.estimateItem && this.estimateItem.estimate) {
            if (this.estimateItem && this.estimateItem.estimate && this.estimateItem.estimate.prodUnits)
                this._prodUnits = this.estimateItem.estimate.prodUnits;

            jccWbsType = this.estimateItem.estimate.wbsTypes.firstOrDefault(wt => (wt.wbsTypeFlags & WbsTypeFlags.IsJobCostCategoryType) != 0);
            if (jccWbsType)
                this.jobCostWbsItems = jccWbsType.wbsItems.getAll();
            else
                this.includeJcc = false;
        }


        // TODO remove this temp code
        if (jccWbsType && this.jobCostWbsItems.length == 0) {
            let estimateId = 0;
            if (this.estimateItem)
                estimateId = this.estimateItem.estimateId;
            this.jobCostWbsItems.push(new WbsItem(estimateId, 0, "(none)", jccWbsType));
            this.jobCostWbsItems.push(new WbsItem(estimateId, 1, "JobCostCat 1", jccWbsType));
            this.jobCostWbsItems.push(new WbsItem(estimateId, 2, "JobCostCat 2", jccWbsType));
        }

        if (this.costItem && this.costItem.costType) {
            let costCenter = this.costItem.costCenter;
            let costType = this.costItem.costType;
            let costTypeName = costType.name;

            this.label = costTypeName;
            if (costCenter)
                this.label += " (" + costCenter.name + ")";

            this.iconName = costType.iconName;

            let entries: DataEntryInfo[] = [];
            let columnInfos = this.getColumnInfosForCostType(costType);

            columnInfos.forEach(columnInfo => {
                let entry = new DataEntryInfo(columnInfo.dataEntryMode, columnInfo.fieldName, columnInfo.dataType, columnInfo.fieldDisplayName, columnInfo.width, columnInfo.align, columnInfo.format);
                entries.push(entry);
            });

            // create the callback function for handling changes
            let valueChanged = (id: string, fieldName: string, newValue: any) => {
                let costType = this.costItem.costType;

                // is unit is a produnit, then newValue is id of combobox entries
                if (fieldName == CostItem.nameof("unit") && costType && costType.hasHours) {
                    let match = this._prodUnits.firstOrDefault(u => u.id == newValue);
                    if (match)
                        newValue = match.name;
                }

                if (this.estimateItem) {
                    let oldValue = this.costItem.getFieldValue(fieldName);
                    if (oldValue != newValue) {
                        this.costItem.setFieldValue(fieldName, newValue);
                        if (this.costItem.id < 0) {
                            this.estimateItem.costItems.add(this.costItem);
                        }
                    }
                };
            }

            // create the DataEntryLogic from each of the entries that descrip a control
            entries.forEach(entry => {
                let isJcc = CostItem.nameof("jobCostCategoryId");
                let addThisColumn = isJcc ? this.includeJcc : true;

                if (addThisColumn) {
                    let value = this.costItem.getFieldValue(entry.fieldName);
                    if (value == undefined)
                        value = this.costItem.displayUndefinedOrNullAs(entry.fieldName, entry.dataType, value === null);

                    let logic = new DataEntryLogic(costTypeName + " " + entry.fieldDisplayName + " " + this.costItem.id, value, entry, valueChanged);

                    if (costType.hasHours && entry.fieldName == CostItem.nameof("unit"))
                        this.setupProdUnits(logic);
                    else if (isJcc)
                        this.setupJobCostCategory(logic);

                    this.dataEntryLogics.push(logic);
                }
            });
        }
    }

    setupProdUnits(puLogic: DataEntryLogic) {
        if (puLogic && puLogic.dataEntryInfo.dataEntryMode == DataEntryMode.ComboBox) {
            puLogic.comboBoxSource = this._prodUnits;
            puLogic.comboBoxSelectedId = -1;
            let match = this._prodUnits.firstOrDefault(u => u.name == this.costItem.unit);
            if (match)
                puLogic.comboBoxSelectedId = match.id;
        }
    }

    setupJobCostCategory(jccLogic: DataEntryLogic) {
        if (jccLogic) {
            if (jccLogic.dataEntryInfo.dataEntryMode == DataEntryMode.ComboBox) {
                jccLogic.comboBoxSelectedId = this.costItem.jobCostCategoryId || 0;
                jccLogic.comboBoxSource = this.jobCostWbsItems;
            }
        }
    }

    getColumnInfosForCostType(costType: CostType): ColumnInfo[] {
        let columnInfos: ColumnInfo[] = [];
        let viewInfoName = "";

        if (costType.isLaborCostType || costType.isEquipmentCostType) {
            viewInfoName = "CostLibraryEditItemCostLaborEquip";
            this.iconName = "common:users"; // TODO: remove this hack
        } else if (costType.isMaterialCostType) {
            viewInfoName = "CostLibraryEditItemCostMaterial";
            this.iconName = "common:gridon"; // TODO: remove this hack
        } else if (costType.isSubcontractorCostType) {
            viewInfoName = "CostLibraryEditItemCostSubcon";
        } else if (costType.isOtherCostType) {
            viewInfoName = "CostLibraryEditItemCostOther";
        }

        if (viewInfoName) {
            const viewInfo = ViewUtils.getMockViewInfo(viewInfoName);
            if (viewInfo) {
                columnInfos = viewInfo.columns;
            }
        }

        return columnInfos;
    }
}

