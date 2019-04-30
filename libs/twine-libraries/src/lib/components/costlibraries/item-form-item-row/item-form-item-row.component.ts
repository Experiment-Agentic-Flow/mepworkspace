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
    templateUrl: "./ItemFormItemRowComponent.html",
    styleUrls: [
        "./ItemFormItemRowComponent.css"
    ]
})
export class ItemFormItemRowComponent implements OnInit {
    @Input() costTypes: CostType[];
    @Input() itemRow: ItemRow;
    @Input() isItemKeyUnique: (code: string) => boolean;
    @Output() fieldChanged = new EventEmitter<{item: Item, fieldName: string}>();
    @Output() costItemAdded = new EventEmitter<{item: Item, costTypeCode: string}>();
    @Output() costItemRemoved = new EventEmitter<{item: Item, costTypeCode: string}>();

    public item: Item;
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
                        this.fieldChanged.emit({item: this.item, fieldName: fieldName});
                    }
                }
            };

            entries.forEach(entry => {
                const elementId = "item-" + this.item.id + "-" + entry.fieldName;
                let logic: DataEntryLogic;

                if (entry.fieldName === "costTypes") {
                    const costTypes = this.costTypes;
                    const checkableItems = costTypes.map(ct => ({ id: ct.id, name: ct.name }));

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
                    }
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
            { "fieldDisplayName": "Code", "fieldName": "itemCode", "dataType": DataType.String, "format": "", "align": "left", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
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
        

        // check if key field  is unique
        if (this.isItemKeyUnique != undefined) {
            const exists = this.isItemKeyUnique(itemKey);
            if (exists) {
                errorCode = "FieldDataError_NameAlreadyExists"; // TODO: need a way to specifiy the field name, in an i18n way
                errorArgs = { assetType: "Cost Library Item" }; // TODO: i18n
            }
        }

        this.textInputLogicItemKey.errorCode = errorCode;
        this.textInputLogicItemKey.errorArgs = errorArgs;
        return errorCode == "";
    }


    costTypeSelectedIds(): string[] {
        const usedCostTypeIds: string[] = [];
        const selectedIds: string[] = [];

        this.itemRow.costItems.forEach(ci => {
            if (ci.costType && ci.costType.id)// && ! ci.isDeleted)
                usedCostTypeIds.push(ci.costType.id);
        });

        this.costTypes.forEach(ct => {
            const inUse = usedCostTypeIds.firstOrDefault(ctUsedId => ct.id === ctUsedId);
            if (inUse)
                selectedIds.push(ct.id);
        });
    
        return selectedIds;
    }

    addOrRemoveCostTypes(selectedIds: string[]): void {
        const costTypesToAdd: CostType[] = [];
        const costItemsToRemove: CostItem[] = [];
        const unSelectedIds: string[] = [];

        this.costTypes.forEach(costType => {
            if (selectedIds.findIndex(costTypeId => costTypeId === costType.id) >= 0) {
                costTypesToAdd.push(costType);
            } else {
                unSelectedIds.push(costType.id);
            }
        });


        this.itemRow.costItems.forEach(costItem => {
            if (costItem.costType && costItem.costType.id != undefined) {// && ! costItem.isDeleted) {
                const costType = this.costTypes.firstOrDefault(ct => ct.id === costItem.costType.id);
                // remove if already in add list
                costTypesToAdd.remove(costType);

                /* is the costType in the unselected list?  In so, remove it */
                if (unSelectedIds.findIndex(costTypeId => costTypeId === costItem.costType.id) >= 0) {
                    costItemsToRemove.push(costItem);
                }
            }
        });

        costTypesToAdd.forEach(costType => {
            this.createCostItem(this.item, costType);
        });

        // TODO: add warning?
        costItemsToRemove.forEach(costItem => {
            this.removeCostItem(this.item, costItem);
        });

        
        this.itemRow.loadItemRowCostItems(this.getCostItems(this.item));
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

    createCostItem(item: Item, costType:  CostType) {
        const costItem = new CostItem();
        costItem.costType = costType;
        //item.costs[costType.code] = costItem;
        this.costItemAdded.emit({item: item, costTypeCode: costType.code});
        }    

    removeCostItem(item: Item, costItem:  CostItem) {
        const costType = this.costTypes.firstOrDefault(ct => ct.id === costItem.costType.id);
        //costItem.isDeleted = true;
        //item.costItems[costType.code] = undefined;
        //delete item.costItems[costType.code];
        this.costItemRemoved.emit({item: item, costTypeCode: costType.code});
    }    

    getCostItems(item: Item) : CostItem[] {
        const costItems:  CostItem[] = [];
        
        Object.keys(item.costs).forEach(key => 
            costItems.push(item.costs[key])
            );
        
        return costItems;
    }
}

export class ItemRow {
    item: any;
    showTheseCostCenters: CostCenter[] | undefined;
    showTheseWbsTypes: WbsType[] = [];
    costItems: CostItem[];
    costCenters: CostCenter[];
    costTypes: CostType[];
    wbsItems: WbsItem[];
    showDetails: boolean;
    isSelected = false;

    constructor(item: any) {
        this.item = item;
        this.costItems = [];
        this.wbsItems = [];
    }

    loadItemRowCostItems(costItems: CostItem[]) {
        //const item = this.estimateItem;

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

        this.costItems.sort((ci1, ci2) => {
            let ci1Order = 0;
            let ci2Order = 0;
            const ci1CostCenter = ci1.costCenter;//this.costCenters.firstOrDefault(cc =>cc.id === ci1.costCenterId);
            const ci2CostCenter = ci2.costCenter;//this.costCenters.firstOrDefault(cc =>cc.id === ci2.costCenterId);

            if (ci1CostCenter && ci1CostCenter.order)
                ci1Order = ci1CostCenter.order;

            if (ci2CostCenter && ci2CostCenter.order) {
                ci2Order = ci2CostCenter.order;
            }

            if (ci1Order === ci2Order) {
                const ci1CostType = ci1.costType;//this.costTypes.firstOrDefault(ct =>ct.id === ci1.costType.id);
                const ci2CostType = ci2.costType;//this.costTypes.firstOrDefault(ct =>ct.id === ci2.costType.id);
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
        //const item = this.estimateItem;
 
        this.wbsItems.clear();
        this.showTheseWbsTypes.forEach(wt => {
            const wbsItem = wbsItems.firstOrDefault(wi => wi.wbsType.id === wt.id);
            if (wbsItem)
                this.wbsItems.push(wbsItem);
        });
    }
}
