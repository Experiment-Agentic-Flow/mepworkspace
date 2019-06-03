import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from "@angular/core"
import { TextInputLogic, TextInputLogicMode } from "../../../common/textinput/TextInputLogic"
//import { AutoCompleteComponent } from "common/components/AutoCompleteComponent"
//import { ComboBoxComponent } from "common/components/ComboBoxComponent"
//import { TextInputComponent } from "../common/TextInputComponent"
import { CostVM as CostItem } from "apps/twineui/src/app/viewModel/cost";
import { CostTypeVM as CostType } from "apps/twineui/src/app/viewModel/costtype";
import { CostCenterVM as CostCenter } from "apps/twineui/src/app/viewModel/costcenter";
import { WbsVM as WbsItem } from "apps/twineui/src/app/viewModel/wbs";
import { WbsTypeVM as WbsType } from "apps/twineui/src/app/viewModel/wbstype";
import { ItemRow } from "../ItemRowContainer/item-row";
import { ItemVM as Item } from "apps/twineui/src/app/viewModel/item";
import { ItemDto  } from "apps/twineui/src/app/dto/item";

import { DataType } from 'wijmo/wijmo'
import { FieldUtils } from '../../../utils/fieldutils/fieldutils'
//import { NameSearchType, SearchProvider, SuggestionSelection } from "common/components/autoComplete/SearchProviders"
import { DataEntryLogic, DataEntryInfo, DataEntryMode } from "../../../common/DataEntryLogic";
import { TextInputRules } from "../../../utils/textinputrules/textinputrules";
//import { ViewUtils } from "app/estimating/spreadsheet/view/ViewUtils"
//import { ItemRow } from "app/libraries/cost/CostLibraryComponent"
//import { ColumnInfo } from 'app/estimating/spreadsheet/view/ViewInfo'
import { CostLibraryItemService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibraryitem.service';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';

@Component({
    // Below [] is required as attribute directive for the component to be used as table row, and isn't in other cases.
    // See https://angular.io/guide/attribute-directives
    selector: "item-form-item-row", 
    templateUrl: "./item-form-item-row.component.html",
    styleUrls: [
        "./item-form-item-row.component.css"
    ]
})
export class ItemFormItemRowComponent implements OnInit, OnChanges {
    //@Input() set itemRow(value: ItemRow) { this.setItemRow(value); }
    //get itemRow() { return this.getItemRow(); }
    @Input() itemRow: ItemRow;
    //@Input() systemCostTypes: CostType[];
    @Input() itemColumnInfos: any[];
    @Input() testItemUniqueItemCode: {isUnique: (itemRow: ItemRow, value: string) => boolean}; 
    @Output() fieldChanged = new EventEmitter<object>();
    @Output() costItemAdded = new EventEmitter<CostType>();
    @Output() costItemRemoved = new EventEmitter<CostType>();
    @Output() focusChanged = new EventEmitter<boolean>();

    public item: Item;
    //public formulas: {id: string, name: string}[];
    public columnInfos: any[];//ColumnInfo[];
    //public includeJcc = true;
    public dataEntryLogics: DataEntryLogic[] = [];
    public label: string;
    public iconName: string;
    public textInputLogicItemCode: TextInputLogic;
    private itemCodeFieldName: string;
    private _itemRow: ItemRow;
    private nameof = <T>(name: keyof T) => name;
    
    /*
    // this seems to be subsumed under isExpanded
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
    */

    constructor(private itemService: CostLibraryItemService) {
        this.label = "";
        this.iconName = "";
        this.itemCodeFieldName = this.nameof<Item>("code") as string;
        this.columnInfos = [];
        //this.formulas = [];
    }

    // We are doing our initialization on ngOnChanges rather than ngOnInit because 
    // the input to this component can change (the virtual scrolling caches and reuses components)
    ngOnChanges(changes: SimpleChanges) {
        //console.log("ItemFormItemRowComponent ngOnChanges:" + JSON.stringify(Object.keys(changes)));
        if (Object.keys(changes).any(key => key == this.nameof<ItemFormItemRowComponent>("itemColumnInfos")))
            this.columnInfos = this.getColumnInfosForItem();

        if (Object.keys(changes).any(key => key == this.nameof<ItemFormItemRowComponent>("itemRow")))
            this.initFromInputs();
    }

    ngOnInit() {
    }

    initFromInputs() {
        this.item = undefined;
        if (this.itemRow) {
            this.item = this.itemRow.item;
            //this.formulas = this.itemRow.collections.formulas;
        }

        if (this.item) {
            const entries: DataEntryInfo[] = [];
 
            this.dataEntryLogics.clear();

            this.columnInfos.forEach(column => {
                const entry = new DataEntryInfo(column.dataEntryMode, column.fieldName, column.dataType, column.fieldDisplayName, column.width, column.align, column.format, column.rules);
                entries.push(entry);
            });

            entries.forEach(entry => {
                const elementId = ItemFormItemRowComponent.generateElementId(this.itemRow, entry.fieldName);
                let logic: DataEntryLogic;

                if (entry.fieldName === "costTypes") {
                    const costTypes = this.itemRow.collections.systemCostTypes || [];
                    const checkableItems = costTypes;

                    logic = new DataEntryLogic(elementId, undefined, entry, this.valueChanged);
                    logic.comboBoxSource = checkableItems;
                    logic.checkBoxComboBoxSelectedIds = this.costTypeSelectedIds(costTypes); 
                 } else {
                    // regular fields
                    let value = FieldUtils.getFieldValue(this.item, entry.fieldName);

                    if (value == undefined) {
                        value = FieldUtils.defaultValueFromDataType(entry.dataType);
                    }

                    logic = new DataEntryLogic(elementId, value, entry, this.valueChanged);

                    if (entry.fieldName === this.itemCodeFieldName) {
                        this.textInputLogicItemCode = logic.textInputLogic;
                        this.textInputLogicItemCode.validatorKey = () => this.validateItemCodeOnKey();
                        this.textInputLogicItemCode.validatorBlur = () => this.validateItemCodeOnBlur();
                        
                        logic.textInputRestoreFocusOnError = true;
                    } else if (entry.fieldName === this.nameof<Item>("formulaId"))
                        this.setupFormulaLogic(logic);
                }

                if (logic) {
                    // there will be a header row that has the labels for these fields
                    logic.includeMagicLabel = false;
                    logic.alwaysShowLabel = false;
                    logic.noBorder = true;                   
                    this.dataEntryLogics.push(logic);
                }
            });
        }
    }

    // the callback function for handling changes
    private valueChanged = (id: string, fieldName: string, dataType: DataType, newValue: any) => {
        // handle the checkbox combo as the array of ids that it is
        if (fieldName === "costTypes") {
            let selectedIds: string[]; // = newValue;
            if (Array.isArray(newValue))
                selectedIds = newValue;

            if (selectedIds != undefined)
                this.addOrRemoveCostTypes(selectedIds);
        } else {
            // regular fields
            let oldValue = FieldUtils.getFieldValue(this.item, fieldName);
            
            if (oldValue == undefined) {
                oldValue = FieldUtils.defaultValueFromDataType(dataType);
            }

            if (oldValue != newValue) {
                const patch = new JsonPatch();
                //FieldUtils.setFieldValue(values, fieldName, newValue);
                //this.fieldChanged.emit(values);

                // TODO: Double check any missing props
                patch.replace(fieldName, newValue);
                this.itemService.update(this.item.id, patch).subscribe(data => {
                    const itemReturned = data;
                    this.item[fieldName] = newValue;
                    if (fieldName == "code" && oldValue == ""){
                        this.fieldChanged.emit({fieldName: fieldName, newValue: newValue, oldValue: oldValue});
                    }
                },
                error => {
                    // TODO: show error state
                    console.log("error updating cost " + error);
                });
    
            }
        }
    };

    // this is handy also for unit testing
    // Made this static so the container of the list of items can set focus to the right textInput when it needs to
    static generateElementId(itemRow: ItemRow, fieldName: string): string {
        let id = "";
        if (itemRow) {
            id = itemRow.id;
        }
        
        return "item-" + id + "-" + fieldName;
    }

    private getColumnInfosForItem(): any[] {//ColumnInfo[] {
        return ItemFormRowColumns.getColumnInfo();
        
        // TODO: get these from somewhere else
        /*
        if ( ! this.itemColumnInfos)
            return columnInfosDefaults;

        const columnInfosSubSet = [];
        this.itemColumnInfos.forEach(ici => {
            const match = columnInfosDefaults.firstOrDefault(ci => ci.fieldName === ici.fieldName);
            if (match) {
                const copy = {fieldDisplayName: match.fieldDisplayName, width: match.width};
                Object.assign(copy, match);
                if (ici.fieldDisplayName != undefined)
                    copy.fieldDisplayName = ici.fieldDisplayName;
                if (ici.width != undefined && typeof ici.width === "number")
                    copy.width = ici.width;
                
                columnInfosSubSet.push(copy); 
            }
        })

        return columnInfosSubSet;
        */
    }

    onFocus() {
        this.focusChanged.emit(true);
    }

    onFocusOut() {
        this.focusChanged.emit(false);
    }

    
    validateItemCodeOnKey(): boolean {
        const itemKey = this.textInputLogicItemCode.value;
        let errorCode = "";

        if (itemKey && !itemKey.isAlphaNumericSpecials()) {
            errorCode = "FieldDataError_FieldMustBeSpecial";
        }

        this.textInputLogicItemCode.errorCode = errorCode;
        return errorCode == "";
    }

    validateItemCodeOnBlur(): boolean {
        let errorCode = "";
        let errorArgs = {};
        const itemKey = this.textInputLogicItemCode.value;

        if ( ! itemKey) {
            errorCode = "FieldDataError_FieldIsRequired"; 
        } else {

            if ( ! this.textInputLogicItemCode.hasChanges)
                return;
            
            const maxLength = 30; // TODO: get this elsewhere
            
            if (itemKey.length  > maxLength) {
                errorCode = "FieldDataError_FieldMustBeFewerChars"; 
                errorArgs = { maxLength: maxLength }; 
            } else  if (this.testItemUniqueItemCode != undefined) {
                // check if key field is in use by another
                const isUnique = this.testItemUniqueItemCode.isUnique(this.itemRow, itemKey);
                if (! isUnique) {
                    const fieldInfo = this.columnInfos.firstOrDefault(ci => ci.fieldName == this.itemCodeFieldName);
                    const fieldDisplayName = fieldInfo ? fieldInfo.fieldDisplayName : this.itemCodeFieldName;

                    errorCode = "FieldDataError_FieldValueAlreadyExists"; 
                    errorArgs = { fieldDisplayName: fieldDisplayName, assetType: "Cost Library Item" }; // TODO: i18n
                }
            }
        }

        this.textInputLogicItemCode.errorCode = errorCode;
        this.textInputLogicItemCode.errorArgs = errorArgs;
        return errorCode == "";
    }

    costTypeSelectedIds(costTypes: CostType[]): string[] {
        const usedCostTypeIds: string[] = [];
        const selectedIds: string[] = [];

        if ( ! costTypes)
            return selectedIds;

        // assumption: if there are item.costsCenterCosts, use the first on, else use item.costs
        let costs = undefined;
        if (this.itemRow.item.costCenterCosts) {
            const keys = Object.keys(this.itemRow.item.costCenterCosts);
            if (keys.length > 0)
                costs = this.itemRow.item.costCenterCosts[keys[0]];
        } else if (this.itemRow.item.costs) {
            costs = this.itemRow.item.costs;
        }
        
        if (costs) {
            Object.keys(costs).forEach(key => {
                const ci = costs[key]; 
                if (ci.costType && ci.costType.id)// && ! ci.isDeleted)
                    usedCostTypeIds.push(ci.costType.id);
            });
        } 
        
        // this.itemRow.costItems.forEach(ci => {
        //     if (ci.costType && ci.costType.id)// && ! ci.isDeleted)
        //         usedCostTypeIds.push(ci.costType.id);
        // });

        if (costTypes)
        costTypes.forEach(ct => {
            const inUse = usedCostTypeIds.firstOrDefault(ctUsedId => ct.id === ctUsedId);
            if (inUse)
                selectedIds.push(ct.id);
        });
    
        return selectedIds;
    }

    // the list of CostType Ids has changed, apply the change
    addOrRemoveCostTypes(selectedIds: string[]): void {
        const costTypes = this.itemRow.collections.systemCostTypes;
        const costTypesToAdd: CostType[] = [];
        const costTypesToRemove: CostType[] = [];
        const unSelectedIds: string[] = [];

        if ( ! costTypes)
            return;

        // figure out which types have been added
        costTypes.forEach(costType => {
            if (selectedIds.findIndex(costTypeId => costTypeId === costType.id) >= 0) {
                costTypesToAdd.push(costType);
            } else {
                unSelectedIds.push(costType.id);
            }
        });
        
        // figure out which types have been removed
        this.itemRow.costItems.forEach(costItem => {
            if (costItem.costType && costItem.costType.id != undefined) {// && ! costItem.isDeleted) {
                const costType = costTypes.firstOrDefault(ct => ct.id === costItem.costType.id);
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
     
    }

    setupFormulaLogic(formulaLogic: DataEntryLogic) {
        if (formulaLogic && formulaLogic.dataEntryInfo.dataEntryMode === DataEntryMode.ComboBox) {
            formulaLogic.comboBoxSelectedId = this.item.formulaId;
            formulaLogic.comboBoxSource = this.itemRow.collections.formulas;
        }
    }

    // TODO: move this elsewhere
    defaultValueFromDataType(dataType: DataType) : any {
        let result: any = "";

        if (dataType === DataType.Number) {
            result = 0;
        } else if (dataType === DataType.Boolean) {
            result = false;
        } else if (dataType === DataType.Object) {
            result = undefined;
        }

        return result;
    }
}

interface ColumnInfo {
    fieldName: string;
    fieldDisplayName: string;
    dataType: DataType;
    align: string;
    width: string;
    format: string;
    dataEntryMode: DataEntryMode;
    rules?: TextInputRules;
}

class ItemFormRowColumns {
    static columnInfosDefaults: ColumnInfo[] = [
        //{ fieldDisplayName: "id", fieldName: "id", dataType: DataType.String, format: "", align: "left", width: "150", dataEntryMode: DataEntryMode.TextInput },
        { fieldDisplayName: "Code", fieldName: "code", "dataType": DataType.String, format: "", align: "left", width: "150", "dataEntryMode": DataEntryMode.TextInput, rules: new TextInputRules(ItemDto.constraints.code.minLength, ItemDto.constraints.code.maxLength) },
        { fieldDisplayName: "Description", fieldName: "description", dataType: DataType.String, format: "", align: "left", width: "500", dataEntryMode: DataEntryMode.TextInput, rules: new TextInputRules(ItemDto.constraints.description.minLength, ItemDto.constraints.description.maxLength) }, 
        { fieldDisplayName: "Unit", fieldName: "takeoffUnit", dataType: DataType.String, format: "", align: "center", width: "150", "dataEntryMode": DataEntryMode.TextInput, rules: new TextInputRules(ItemDto.constraints.takeoffUnit.minLength, ItemDto.constraints.takeoffUnit.maxLength) },
        { fieldDisplayName: "Formula", fieldName: "formulaId", dataType: DataType.Number, format: "", align: "left", width: "250", "dataEntryMode": DataEntryMode.ComboBox },
        /* will use the "costTypes" as  fieldname for costTypes, it is not a real field on the estimateItem */
        { fieldDisplayName: "Cost Types", fieldName: "costTypes", dataType: DataType.Object, format: "", align: "left", width: "250", "dataEntryMode": DataEntryMode.CheckboxComboBox },
        ];
    

    //static columnInfos: Map<string, object>;
    static getColumnInfo(): ColumnInfo[] {
        // TODO: get these from somewhere else

        //if ( ! this.itemColumnInfos)
            return ItemFormRowColumns.columnInfosDefaults;
/*
        const columnInfosSubSet = [];
        this.itemColumnInfos.forEach(ici => {
            const match = ItemFormItemRowComponent.columnInfosDefaults.firstOrDefault(ci => ci.fieldName === ici.fieldName);
            if (match) {
                const copy = {fieldDisplayName: match.fieldDisplayName, width: match.width};
                Object.assign(copy, match);
                if (ici.fieldDisplayName != undefined)
                    copy.fieldDisplayName = ici.fieldDisplayName;
                if (ici.width != undefined && typeof ici.width === "number")
                    copy.width = ici.width;
                
                columnInfosSubSet.push(copy); 
            }
        })

        return columnInfosSubSet;
*/
    }    
}