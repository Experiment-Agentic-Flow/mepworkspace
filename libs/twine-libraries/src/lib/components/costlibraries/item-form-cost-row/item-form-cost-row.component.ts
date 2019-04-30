import { Component, Input, Output, EventEmitter, OnInit } from "@angular/core";
import { CostDto as CostItem } from "apps/twineui/src/app/dto/cost";
//import { CostTypeDto as CostType } from "apps/twineui/src/app/dto/costtype";
import { CostCenterDto as CostCenter } from "apps/twineui/src/app/dto/costcenter";
import { WbsDto as WbsItem } from "apps/twineui/src/app/dto/wbs";
import { ItemVM as EstimateItem } from "apps/twineui/src/app/viewModel/item";
import { throwError, Observable } from "rxjs";
import { catchError } from "rxjs/operators";
import { DataType } from 'wijmo/wijmo';
//import { NameSearchType, SearchProvider, SuggestionSelection } from "../common/components/autoComplete/SearchProviders"
import { DataEntryLogic, DataEntryInfo, DataEntryMode } from "../../../common/DataEntryLogic";
import { PropertyBindingType } from "@angular/compiler";
//import { ColumnInfo } from 'app/estimating/spreadsheet/view/ViewInfo'

// TODO: maybe
enum CostClass {
    Labor = 0,
    Material = 1,
    Equipment = 2,
    Subcontractor = 3,
    Other = 4
}
/*
interface EstimateItem {
    id: string;
    description: string;
    unit: string;
}

interface WbsItem {
    id: string;
    code: string;
    name: string;
}

interface WbsType {
    id: string;
    code: string;
    name: string;
    isJobCostCategoryType: boolean;
}
*/
interface CostType {
    id: string;
    code: string;
    name: string;
    order: number;
    displayNameCode: string;
    displayNameConversion: string;
    displayNameConversionAdjusted: string;
    displayNameQuantity: string;
    displayNameQuantityAdjustment: string;
    displayNameQuantityAdjustmentMethod: string;
    displayNameQuantityAdjusted: string;
    displayNameUnit: string;
    displayNameRate: string;
    displayNameCostAdjustment: string;
    displayNameCostAdjustmentMethod: string;
    displayNameRateAdjusted: string;
    displayNameUnitCost: string;
    displayNameUnitCostAdjusted: string;
    displayNameTotal: string;
    displayNameTotalAdjusted: string;
    displayNameGrossUnitcost: string;
    displayNameGrossTotal: string;

    iconName: string;
    //isLaborCostType: boolean;
    //isEquipmentCostType: boolean;
    //isMaterialCostType: boolean;
    //isSubcontractorCostType: boolean;
    //isOtherCostType: boolean;
}

@Component({
    selector: "item-form-cost-row", // [] is required in selector for the component to be used as table row
    templateUrl: "./ItemFormCostRowComponent.html",
    styleUrls: [
        "./ItemFormCostRowComponent.css"
    ]
})
export class ItemFormCostRowComponent implements OnInit {
    // TODO: this is temp, if we support this we will find a place for this
    static prodUnits = [{id: "qty/time", name: "qty/time"}, {id: "time/qty", name: "time/qty"}, ];
    
    @Input() item: EstimateItem;
    @Input() costItem: CostItem;
    @Input() costType: CostType;
    @Input() costCenter: CostCenter;
    @Input() jobCostCategoryWbsItems: WbsItem[];
    //@Input() unitSearchProvider: SearchProvider; // for material types
    @Output() fieldChanged = new EventEmitter<{costItem: CostItem, fieldName: string}>();
 
    public columnInfos: any[];// TODO: find a place for ColumnInfo[];
    public includeJcc = true; 
    public dataEntryLogics: DataEntryLogic[] = [];
    public label: string;
    public iconName: string;
    public hasProductivity: boolean;
    public prodUnits:  {id: string, name: string}[]; 
    private nameof = <T>(name: keyof T) => name;

    constructor() {
        this.prodUnits = ItemFormCostRowComponent.prodUnits;
        this.label = "";
        this.iconName = "";
        this.columnInfos = [];
    }

    ngOnInit() {
        this.columnInfos = this.getColumnInfosForCostType(this.costType);
        this.includeJcc = this.jobCostCategoryWbsItems && this.jobCostCategoryWbsItems.length > 0;

        if (this.costItem) {
            const costTypeName = this.costType.name;

            this.hasProductivity = this.costTypeHasProductivity(this.costType);

            this.label = costTypeName;
            if (this.costCenter)
                this.label += " (" + this.costCenter.name + ")";

            this.iconName = this.costType.iconName;

            const entries: DataEntryInfo[] = [];
 
            this.columnInfos.forEach(columnInfo => {
                const entry = new DataEntryInfo(columnInfo.dataEntryMode, columnInfo.fieldName, columnInfo.dataType, columnInfo.fieldDisplayName, columnInfo.width, columnInfo.align, columnInfo.format);
                entries.push(entry);
            });

            // create the callback function for handling changes
            const valueChanged = (id: string, fieldName: string, newValue: any) => {

                // is unit is a produnit, then newValue is id of combobox entries
                if (fieldName == this.nameof<CostItem>("unit") && this.hasProductivity) {
                    const match = this.prodUnits.firstOrDefault(u => u.id === newValue);
                    if (match)
                        newValue = match.name;
                }

                const oldValue = this.getFieldValue(this.costItem, fieldName);
                if (oldValue !== newValue) {
                    this.setFieldValue(this.costItem, fieldName, newValue);
                    this.fieldChanged.emit({costItem: this.costItem, fieldName: fieldName});
                }
            }

            // create the DataEntryLogic from each of the entries that describe a control
            entries.forEach(entry => {
                const elementId = "item-" + this.item.id + "-" +  costTypeName + "-" + entry.fieldDisplayName;
                const isJcc = this.nameof<CostItem>("jobCostCategoryId") === entry.fieldName;
                let addThisColumn = true;
                
                if (isJcc)
                    addThisColumn = this.includeJcc;

                if (addThisColumn) {
                    let value = this.getFieldValue(this.costItem, entry.fieldName);
                    if (value == undefined)
                        value = this.defaultValueFromDataType(entry.dataType);

                    const logic = new DataEntryLogic(elementId, value, entry, valueChanged);

                    if (isJcc)
                        this.setupJobCostCategory(logic);
                    else if (entry.fieldName === this.nameof<CostItem>("unit")) {
                        if (this.hasProductivity) 
                            this.setupProdUnits(logic);
                        else
                            this.setupUnits(logic);
                    }
                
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

    // TODO: move this elsewhere
    defaultValueFromDataType(dataType: DataType) : any {
        let result: any = "";

        if (dataType === DataType.Number) {
            result = 0;
        } else if (dataType === DataType.Boolean) {
            result = false;
        }

        return result;
    }

    private costTypeHasProductivity(costType: CostType) {
        //return costType.isLaborCostType  || costType.isEquipmentCostType || costType.isSubcontractorCostType; 
        //return costType.code === "Labor" || costType.code === "Equipment" || costType.code === "Subcontractor"; 
        return this.isLaborCostType(costType)  || this.isEquipmentCostType(costType) || this.isSubcontractorCostType(costType); 
    }

    setupProdUnits(puLogic: DataEntryLogic) {
        if (puLogic && puLogic.dataEntryInfo.dataEntryMode === DataEntryMode.ComboBox) {
            puLogic.comboBoxSource = this.prodUnits;
            puLogic.comboBoxSelectedId = this.prodUnits[0].id; // TODO: 
            const match = this.prodUnits.firstOrDefault(u => u.name === this.costItem.unit);
            if (match)
                puLogic.comboBoxSelectedId = match.id;
        }
    }

    // TODO when we have an seatrch provider for units
    setupUnits(logic: DataEntryLogic) {
        if (logic && logic.dataEntryInfo.dataEntryMode === DataEntryMode.AutoComplete) {
            //logic.autoCompleteProvider = this.unitSearchProvider;
         }
    }

    setupJobCostCategory(jccLogic: DataEntryLogic) {
        if (jccLogic && jccLogic.dataEntryInfo.dataEntryMode === DataEntryMode.ComboBox) {
            jccLogic.comboBoxSelectedId = this.costItem.jobCostCategoryId;
            jccLogic.comboBoxSource = this.jobCostCategoryWbsItems;
        }
    }


    // this is an ide  for how to build the field list based on what is defined in the CostType "DisplayNameXXX fields.
    getColumnInfosForCostType2(costType: CostType): any[] {//ColumnInfo[] {
 
        const genericColInfos = [
            { "fieldDisplayName": "", "fieldName": "rate", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "", "fieldName": "code", "dataType": DataType.String, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.AutoComplete },
            { "fieldDisplayName": "", "fieldName": "conversion", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.AutoComplete },
            { "fieldDisplayName": "", "fieldName": "unit", "dataType": DataType.String, "format": "", "align": "center", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "", "fieldName": "quantityAdjustment", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategoryId", "dataType": DataType.Number, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
            { "fieldDisplayName": "", "fieldName": "unitCost", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        ];

        //let columnInfos: ColumnInfo[] = [];
        const columnInfos = [];

        for (const genericColInfo of genericColInfos) {
            const columnInfo = { fieldDisplayName: ""};
            let fieldDisplayName = genericColInfo.fieldDisplayName;

            if ( ! fieldDisplayName)
                fieldDisplayName = this.displayNameFromFieldName(costType, genericColInfo.fieldName);

            if (fieldDisplayName)
            {
                // clone
                Object.keys(genericColInfo).forEach(key => columnInfo[key] = genericColInfo[key]);
                columnInfo.fieldDisplayName = fieldDisplayName;
                columnInfos.push(columnInfo);
            }
        }
        
        return columnInfos;
    }

    getColumnInfosForCostType(costType: CostType): any[] {//ColumnInfo[] {
        const labeqColInfo = [
            { "fieldDisplayName": "Productivity", "fieldName": "conversion", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Productivity Unit", "fieldName": "unit", "dataType": DataType.String, "align": "center", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
            { "fieldDisplayName": "Mix", "fieldName": "code", "dataType": DataType.String, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.AutoComplete },
            { "fieldDisplayName": "Rate", "fieldName": "rate", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategoryId", "dataType": DataType.Number, "format": "", "align": "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
            { "fieldDisplayName": "Unit Cost", "fieldName": "unitCost", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        ];

        const matColInfo = [
            { "fieldDisplayName": "Price", "fieldName": "rate", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Price Link", "fieldName": "code", "dataType": DataType.String, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Conversion", "fieldName": "conversion", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Unit", "fieldName": "unit", "dataType": DataType.String, "format": "", "align": "center", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Waste", "fieldName": "quantityAdjustment", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategoryId", "dataType": DataType.Number, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
            { "fieldDisplayName": "Unit Cost", "fieldName": "unitCost", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        ];
                
        const subsColInfo = [
            { "fieldDisplayName": "Productivity", "fieldName": "conversion", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Productivity Unit", "fieldName": "unit", "dataType": DataType.String, "align": "center", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
            { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategoryId", "dataType": DataType.Number, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
            { "fieldDisplayName": "Unit Cost", "fieldName": "unitCost", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        ];

        const otherColInfo = [
            { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategoryId", "dataType": DataType.Number, "format": "", "align": "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
            { "fieldDisplayName": "Unit Cost", "fieldName": "unitCost", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        ];
 
        //let columnInfos: ColumnInfo[] = [];
        let columnInfos = [];

        if (this.isLaborCostType(costType) || this.isEquipmentCostType(costType)) {
            columnInfos = labeqColInfo;
            this.iconName = "common:users"; // TODO: remove this hack
        } else if (this.isMaterialCostType(costType)) {
            columnInfos = matColInfo
            this.iconName = "common:gridon"; // TODO: remove this hack
        } else if (this.isSubcontractorCostType(costType)) {
            columnInfos = subsColInfo
        } else if (this.isOtherCostType(costType)) {
            columnInfos = otherColInfo
        }

        return columnInfos;
    }


    // TODO: move this somewhere better
    // This goes through the CostType's field of the form DisplayNameXXX and returns that value of the one
    // that matches the passsed-in fieldname (case insensitive).  For example, "conversion" would match the
    // costType property name "displayNameConversion" and return the value of that property.
    // return undefined if no matching defined entry is found
    displayNameFromFieldName(costType: CostType, fieldName: string): string | undefined {
        const prefix = "displayName";
        const keys = Object.keys(costType);
        
        for (const key of keys) {
            if ((prefix + fieldName).toLocaleLowerCase() === key.toLocaleLowerCase()) {
                const displayName = costType[key];
                if (displayName)
                    return displayName;
            }
        }
    
        return undefined;
    }

    // this is temp stuff
    isLaborCostType(costType: CostType): boolean {
        return costType.code == "Labor"; 
    }

    isEquipmentCostType(costType: CostType): boolean {
        return costType.code == "Equipment"; 
    }

    isMaterialCostType(costType: CostType): boolean {
        return costType.code == "Material"; 
    }

    isSubcontractorCostType(costType: CostType): boolean {
        return costType.code == "Subcontractor"; 
    }

    isOtherCostType(costType: CostType): boolean {
        return costType.code == "Other"; 
    }
}

