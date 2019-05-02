import { Component, Input, Output, EventEmitter, OnInit } from "@angular/core"
import { TextInputLogic, TextInputLogicMode } from "../common/TextInputLogic"
//import { AutoCompleteComponent } from "common/components/AutoCompleteComponent"
//import { ComboBoxComponent } from "common/components/ComboBoxComponent"
//import { TextInputComponent } from "../common/TextInputComponent"
import { CostVM as CostItem } from "apps/twineui/src/app/viewModel/cost";
import { CostTypeVM as CostType } from "apps/twineui/src/app/viewModel/costtype";
import { CostCenterVM as CostCenter } from "apps/twineui/src/app/viewModel/costcenter";
import { WbsVM as WbsItem } from "apps/twineui/src/app/viewModel/wbs";
import { WbsTypeVM as WbsType } from "apps/twineui/src/app/viewModel/wbstype";
import { ItemVM as Item } from "apps/twineui/src/app/viewModel/item";

import { DataType } from 'wijmo/wijmo'
//import { NameSearchType, SearchProvider, SuggestionSelection } from "common/components/autoComplete/SearchProviders"
import { DataEntryLogic, DataEntryInfo, DataEntryMode } from "../../../common/DataEntryLogic";
//import { ViewUtils } from "app/estimating/spreadsheet/view/ViewUtils"
//import { ItemRow } from "app/libraries/cost/CostLibraryComponent"
//import { ColumnInfo } from 'app/estimating/spreadsheet/view/ViewInfo'

@Component({
    // Below [] is required as attribute directive for the component to be used as table row, and isn't in other cases.
    // See https://angular.io/guide/attribute-directives
    selector: "item-form-item-row", 
    templateUrl: "./item-form-item-row.component.html",
    styleUrls: [
        "./item-form-item-row.component.css"
    ]
})
export class ItemFormItemRowComponent implements OnInit {
    @Input() itemRow: ItemRow;
    @Input() systemCostTypes: CostType[];
    //@Input() formulas: {id: string, name: string}[];
    @Input() itemColumnInfos: any[];
    @Input() testItemUniqueKey: {matching: (value: string) => ItemRow[]}; 
    @Output() fieldChanged = new EventEmitter<string>();
    @Output() buttonPushed = new EventEmitter<string>(); // for handling Next/Prev someday?
    @Output() costItemAdded = new EventEmitter<CostType>();
    @Output() costItemRemoved = new EventEmitter<CostType>();

    public item: Item;
    public formulas: {id: string, name: string}[];
    public columnInfos: any[];//ColumnInfo[];
    public includeJcc = true;
    public dataEntryLogics: DataEntryLogic[] = [];
    public label: string;
    public iconName: string;
    public textInputLogicItemKey: TextInputLogic;
    private itemKeyFieldName: string;
    private nameof = <T>(name: keyof T) => name;
     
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
        this.itemKeyFieldName = this.nameof<Item>("code") as string;
        this.columnInfos = [];
    }

    ngOnInit() {
        this.formulas = this.itemRow.libraryCollections.formulas;
        this.columnInfos = this.getColumnInfosForItem();
        this.item = this.itemRow.item;
        if (this.item) {
            const entries: DataEntryInfo[] = [];
 
            this.columnInfos.forEach(column => {
                const entry = new DataEntryInfo(column.dataEntryMode, column.fieldName, column.dataType, column.fieldDisplayName, column.width, column.align, column.format);
                entries.push(entry);
            });

            // create the callback function for handling changes
            const valueChanged = (id: string, fieldName: string, newValue: any) => {
                // handle the checkbox combo as the array of ids that it is
                if (fieldName === "costTypes") {
                    let selectedIds: string[]; // = newValue;
                    if (Array.isArray(newValue))
                        selectedIds = newValue;

                    if (selectedIds != undefined)
                        this.addOrRemoveCostTypes(selectedIds);
                } else {
                    // regular fields
                    const oldValue = this.getFieldValue(this.item, fieldName);
                    if (oldValue != newValue) {
                        this.setFieldValue(this.item, fieldName, newValue);
                        this.fieldChanged.emit(fieldName);
                    }
                }
            };

            entries.forEach(entry => {
                const elementId = "item-" + this.item.id + "-" + entry.fieldName;
                let logic: DataEntryLogic;

                if (entry.fieldName === "costTypes") {
                    const costTypes = this.systemCostTypes;
                    const checkableItems = costTypes ? costTypes.map(ct => ({ id: ct.id, name: ct.name })) : [];

                    logic = new DataEntryLogic(elementId, undefined, entry, valueChanged);
                    logic.comboBoxSource = checkableItems;
                    logic.checkBoxComboBoxSelectedIds = this.costTypeSelectedIds(); 
                 } else {
                    // regular fields
                    let value = this.getFieldValue(this.item, entry.fieldName);

                    if (value == undefined) {
                        value = this.defaultValueFromDataType(entry.dataType);
                    }

                    logic = new DataEntryLogic(elementId, value, entry, valueChanged);

                    if (entry.fieldName === this.itemKeyFieldName) {
                        this.textInputLogicItemKey = logic.textInputLogic;
                        this.textInputLogicItemKey.validatorKey = () => this.validateItemKeyOnKey();
                        this.textInputLogicItemKey.validatorBlur = () => this.validateItemKeyOnBlur();
                    } else if (entry.fieldName === this.nameof<Item>("formulaId"))
                        this.setupFormulaLogic(logic);
                }

                if (logic) {
                    // there will be a header row that has the labels for these fields
                    logic.includeMagicLabel = false;
                    logic.alwaysShowLabel = false;
                    
                    this.dataEntryLogics.push(logic);
                }
            });
        }
    }

    private getFieldValue(item: object, fieldName: string /*, dataType: DataType*/): number |string | boolean | Date {
        // TODO: FieldUtils.getValueFromPropertyPath(item, fieldName);
        return item[fieldName];
    }

    private setFieldValue(item: object, fieldName: string /*, dataType: DataType*/, value: number | string | boolean | Date) {
        // TODO: FieldUtils.setValueFromPropertyPath(item, fieldName, newValue);
        item[fieldName] = value;
    }

    // TODO: should probably pass this in from the parent
    private getColumnInfosForItem(): any[] {//ColumnInfo[] {
        // TODO: get these from somewhere else
        const columnInfos = [
            { "fieldDisplayName": "Code", "fieldName": "code", "dataType": DataType.String, "format": "", "align": "left", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Description", "fieldName": "description", "dataType": DataType.String, "align": "left", "width": 500, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Unit", "fieldName": "takeoffUnit", "dataType": DataType.String, "format": "", "align": "center", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Formula", "fieldName": "formulaId", "dataType": DataType.Number, "format": "", "align": "left", "width": 250, "dataEntryMode": DataEntryMode.ComboBox },
            /* will use the "costTypes" as  fieldname for costTypes, it is not a real field on the estimateItem */
            { "fieldDisplayName": "Cost Types", "fieldName": "costTypes", "dataType": DataType.Object, "format": "", "align": "left", "width": 250, "dataEntryMode": DataEntryMode.CheckboxComboBox },
            ];

        return columnInfos;
    }

    validateItemKeyOnKey(): boolean {
        const itemKey = this.textInputLogicItemKey.value;
        let errorCode = "";

        if (itemKey && !itemKey.isAlphaNumericSpecials()) {
            errorCode = "FieldDataError_FieldMustBeSpecial";
        }

        this.textInputLogicItemKey.errorCode = errorCode;
        return errorCode == "";
    }

    validateItemKeyOnBlur(): boolean {
        const itemKey = this.textInputLogicItemKey.value;
        let errorCode = "";
        let errorArgs = {};
        
        // check if key field is in use by another
        if (this.testItemUniqueKey != undefined) {
            const matchingItemRows = this.testItemUniqueKey.matching(itemKey);
            matchingItemRows.remove(this.itemRow);
            if (matchingItemRows.length > 0) {
                const fieldInfo = this.columnInfos.firstOrDefault(ci => ci.fieldName == this.itemKeyFieldName);
                const fieldDisplayName = fieldInfo ? fieldInfo.fieldDisplayName : this.itemKeyFieldName;

                errorCode = "FieldDataError_FieldValueAlreadyExists"; 
                errorArgs = { fieldDisplayName: fieldDisplayName, assetType: "Cost Library Item" }; // TODO: i18n
            }
        }

        this.textInputLogicItemKey.errorCode = errorCode;
        this.textInputLogicItemKey.errorArgs = errorArgs;
        return errorCode == "";
    }

    setupFormulaLogic(formulaLogic: DataEntryLogic) {
        if (formulaLogic && formulaLogic.dataEntryInfo.dataEntryMode === DataEntryMode.ComboBox) {
            formulaLogic.comboBoxSelectedId = this.item.formulaId;
            formulaLogic.comboBoxSource = this.formulas;
        }
    }

    costTypeSelectedIds(): string[] {
        const usedCostTypeIds: string[] = [];
        const selectedIds: string[] = [];

        this.itemRow.costItems.forEach(ci => {
            if (ci.costType && ci.costType.id)// && ! ci.isDeleted)
                usedCostTypeIds.push(ci.costType.id);
        });

        this.systemCostTypes.forEach(ct => {
            const inUse = usedCostTypeIds.firstOrDefault(ctUsedId => ct.id === ctUsedId);
            if (inUse)
                selectedIds.push(ct.id);
        });
    
        return selectedIds;
    }

    // the list of CostType Ids has changed, apply the change
    addOrRemoveCostTypes(selectedIds: string[]): void {
        const costTypesToAdd: CostType[] = [];
        const costTypesToRemove: CostType[] = [];
        const unSelectedIds: string[] = [];

        // figure out which types have been added
        this.systemCostTypes.forEach(costType => {
            if (selectedIds.findIndex(costTypeId => costTypeId === costType.id) >= 0) {
                costTypesToAdd.push(costType);
            } else {
                unSelectedIds.push(costType.id);
            }
        });
        
        // figure out which types have been removed
        this.itemRow.costItems.forEach(costItem => {
            if (costItem.costType && costItem.costType.id != undefined) {// && ! costItem.isDeleted) {
                const costType = this.systemCostTypes.firstOrDefault(ct => ct.id === costItem.costType.id);
                // remove if already in add list
                costTypesToAdd.remove(costType);

                /* is the costType in the unselected list?  In so, remove it */
                if (unSelectedIds.findIndex(costTypeId => costTypeId === costItem.costType.id) >= 0) {
                    costTypesToRemove.push(costItem.costType);
                }
            }
        });

        // emit the results of the adds
        costTypesToAdd.forEach(costType => {
            if (this.costItemAdded)
                this.costItemAdded.emit(costType);
         });

        // TODO: add warning?
        // emit the results of the removes
        costTypesToRemove.forEach(costType => {
            if (this.costItemRemoved)
                this.costItemRemoved.emit(costType);
        });
     
        this.itemRow.loadItemRowCostItems(this.getCostItemsAsArray(this.item));
    }

    defaultValueFromDataType(dataType: DataType) : any {
        let result: any = "";

        if (dataType === DataType.Number) {
            result = 0;
        } else if (dataType === DataType.Boolean) {
            result = false;
        }

        return result;
    }

    getCostItemsAsArray(item: Item) : CostItem[] {
        const costItems:  CostItem[] = [];
        
        Object.keys(item.costs).forEach(key => 
            costItems.push(item.costs[key])
            );
        
        return costItems;
    }
}

export class ItemRow {
    item: Item;
    showTheseCostCenters: CostCenter[] | undefined;
    showTheseWbsTypes: WbsType[] = [];
    costItems: CostItem[];
    costCenters: CostCenter[];
    wbsItems: WbsItem[];
    
    libraryCollections: {
        jobCostCategoryWbsItems: WbsItem[];
        formulas: {id: string, name: string}[];
    }

    
    showDetails: boolean;
    isSelected = false;

    constructor(item: Item) {
        this.item = item;
        this.costItems = [];
        this.costCenters = [];
        this.wbsItems = [];
        // TODO: consider
        this.libraryCollections = {jobCostCategoryWbsItems: [], formulas: []};
        }

    loadItemRowCostItems(costItems: CostItem[]) {
        this.costItems.clear();
        costItems.forEach(ci => {
            if (true) {//(!ci.isDeleted) {
                let show = true;
                if (ci.costCenter && this.showTheseCostCenters)
                    show = this.showTheseCostCenters.firstOrDefault(cc => cc.id === ci.costCenter.id) != undefined;

                if (show)
                    this.costItems.push(ci);
            }
        });

        // we want to sort the costItems by costCenter order (if there are costCenters) then costType order
        // we are not assuming that the order fields are filled in, someday we can be sure they will be
        this.costItems.sort((ci1, ci2) => {
            let ci1Order = 0;
            let ci2Order = 0;
            const ci1CostCenter = ci1.costCenter;
            const ci2CostCenter = ci2.costCenter;

            if (ci1CostCenter && ci1CostCenter.order)
                ci1Order = ci1CostCenter.order;

            if (ci2CostCenter && ci2CostCenter.order) {
                ci2Order = ci2CostCenter.order;
            }

            if (ci1Order === ci2Order) {
                const ci1CostType = ci1.costType;
                const ci2CostType = ci2.costType;
                ci1Order = 0;
                ci2Order = 0;

                if (ci1CostType && ci1CostType.order)
                    ci1Order = ci1CostType.order;

                if (ci2CostType && ci2CostType.order) {
                    ci2Order = ci2CostType.order;
                }
            }

            return ci1Order - ci2Order;
        });

    }

    loadItemRowWbsItems(wbsItems: WbsItem[]) {
        this.wbsItems.clear();
        this.showTheseWbsTypes.forEach(wt => {
            const wbsItem = wbsItems.firstOrDefault(wi => wi.wbsType.id === wt.id);
            if (wbsItem)
                this.wbsItems.push(wbsItem);
        });
    }
}
