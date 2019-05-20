import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from "@angular/core";
import { ItemVM as Item } from "apps/twineui/src/app/viewModel/item";
import { CostVM as CostItem } from "apps/twineui/src/app/viewModel/cost";
//import { CostTypeDto as CostType } from "apps/twineui/src/app/dto/costtype";
import { CostCenterVM as CostCenter } from "apps/twineui/src/app/viewModel/costcenter";
import { WbsVM as WbsItem } from "apps/twineui/src/app/viewModel/wbs";
//import { ItemVM as Item } from "apps/twineui/src/app/viewModel/item";
import { throwError, Observable } from "rxjs";
import { catchError } from "rxjs/operators";
import { DataType } from 'wijmo/wijmo';
//import { NameSearchType, SearchProvider, SuggestionSelection } from "../common/components/autoComplete/SearchProviders"
import { DataEntryLogic, DataEntryInfo, DataEntryMode } from "../../../common/DataEntryLogic";
import { PropertyBindingType } from "@angular/compiler";
import { CostTypeVM as CostType} from "apps/twineui/src/app/viewModel/costtype";
//import { ColumnInfo } from 'app/estimating/spreadsheet/view/ViewInfo'


@Component({
    selector: "item-form-cost-row", // [] is required in selector for the component to be used as table row
    templateUrl: "./item-form-cost-row.component.html",
    styleUrls: [
        "./item-form-cost-row.component.css"
    ]
})
export class ItemFormCostRowComponent implements OnInit, OnChanges {
    @Input() item: Item; 
    @Input() costItem: CostItem;
    @Input() jobCostCategoryWbsItems: WbsItem[];
    //@Input() unitSearchProvider: SearchProvider; // for material types
    @Output() fieldChanged = new EventEmitter<string>();
 
    public costType: CostType;
    public costCenter: CostCenter;
    
    public columnInfos: any[];// TODO: find a place for ColumnInfo[];
    public includeJcc = true; 
    public dataEntryLogics: DataEntryLogic[];
    public label: string;
    public iconName: string;
    public hasHours: boolean;
    public prodUnits:  {id: string, name: string}[]; 
    private _item: Item;
    private _costItem: CostItem;
    private nameof = <T>(name: keyof T) => name;

    constructor() {
        this.prodUnits = ProductivityUnits.list;
        this.label = "";
        this.iconName = "";
        this.columnInfos = [];
        this.dataEntryLogics = [];
    }

    ngOnChanges(changes: SimpleChanges) {
        //console.log("ItemFormCostRowComponent ngOnChanges:" + JSON.stringify(Object.keys(changes)));
        if (Object.keys(changes).any(key => key == this.nameof<ItemFormCostRowComponent>("item") || key == this.nameof<ItemFormCostRowComponent>("costItem")))
            this.initFromInputs();
    }

    ngOnInit() {
    }

    initFromInputs() {
        this.includeJcc = this.jobCostCategoryWbsItems && this.jobCostCategoryWbsItems.length > 0;
        this.dataEntryLogics.clear();
        
        if (this.costItem) {
            this.costType = this.costItem.costType;
            this.costCenter = this.costItem.costCenter;

            this.columnInfos = this.getColumnInfosForCostType(this.costType);

            const costTypeName = this.costType.name;
            const costTypeCode = this.costType.code;

            this.hasHours = this.costTypeHasHours(this.costType);

            this.label = costTypeName;
            if (this.costCenter)
                this.label += " (" + this.costCenter.name + ")";

            this.iconName = this.costType.iconName;

            const entries: DataEntryInfo[] = [];
 
            this.columnInfos.forEach(columnInfo => {
                const entry = new DataEntryInfo(columnInfo.dataEntryMode, columnInfo.fieldName, columnInfo.dataType, columnInfo.fieldDisplayName, columnInfo.width, columnInfo.align, columnInfo.format);
                entries.push(entry);
            });


            // create the DataEntryLogic from each of the entries that describe a control
            entries.forEach(entry => {
                const elementId = this.generateElementId(entry.fieldName);
                const isJcc = this.nameof<CostItem>("jobCostCategory") === entry.fieldName;
                const addThisColumn = isJcc ? this.includeJcc : true; // we won't show JCC  combos if the user has no jcc defined
                
                if (addThisColumn) {
                    let value = this.getFieldValue(this.costItem, entry.fieldName);
                    
                    if (value == undefined) {
                        value = this.defaultValueFromDataType(entry.dataType);
                    }
                    
                    const logic = new DataEntryLogic(elementId, value, entry, this.valueChanged);

                    if (isJcc)
                        this.setupJobCostCategory(logic);
                    else if (entry.fieldName === this.nameof<CostItem>("unit")) {
                        if (this.hasHours) 
                            this.setupProdUnits(logic);
                        else
                            this.setupUnits(logic);
                    }
                
                this.dataEntryLogics.push(logic);
                }
            });
        }
    }

     // the callback function for handling changes
     private valueChanged = (id: string, fieldName: string, dataType: DataType, newValue: any) => {

        // is unit is a produnit, then newValue is id of combobox entries
        if (fieldName === this.nameof<CostItem>("unit") && this.hasHours) {
            const match = this.prodUnits.firstOrDefault(u => u.id === newValue);
            if (match)
                newValue = match.name;
        }

        let oldValue = this.getFieldValue(this.costItem, fieldName);
        if (oldValue == undefined)
            oldValue = this.defaultValueFromDataType(dataType);

        if (oldValue !== newValue) {
            this.setFieldValue(this.costItem, fieldName, newValue);
            this.fieldChanged.emit(fieldName);
        }
    }

   
    // this is handy also for unit testing
    public generateElementId(fieldName: string): string {
        let id = "";
        if (this.item)
            id = this.item.id;

        let appendCostCenterName = "";
        if (this.costCenter)
            appendCostCenterName = "-" + this.costCenter.name;

        return `item-${id}-cost-${this.costType.code}-${fieldName}` + appendCostCenterName;
    }

    public getFieldValue(item: Object, fieldName: string /*, dataType: DataType*/): number |string | boolean | Date {
        // TODO: FieldUtils.getValueFromPropertyPath(item, fieldName);
        if (item.hasOwnProperty(fieldName))
            return item[fieldName];
        
        return undefined;
    }

    private setFieldValue(item: Object, fieldName: string /*, dataType: DataType*/, value: number | string | boolean | Date) {
        // TODO: FieldUtils.setValueFromPropertyPath(item, fieldName, newValue);
        if (item.hasOwnProperty(fieldName))
            item[fieldName] = value;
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

    private costTypeHasHours(costType: CostType) {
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
            // jccLogic.comboBoxSelectedId = this.costItem.jobCostCategoryId;
            jccLogic.comboBoxSelectedId = this.costItem.jobCostCategory ? this.costItem.jobCostCategory.id : "";
            jccLogic.comboBoxSource = this.jobCostCategoryWbsItems;
        }
    }


    // this is an idea for how to build the field list based on what is defined in the CostType "DisplayNameXXX fields.
    getColumnInfosForCostType2(costType: CostType): any[] {//ColumnInfo[] {

        // order appropriate for material        
        const genericColInfos1 = [
            { "fieldDisplayName": "", "fieldName": "rate", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "", "fieldName": "code", "dataType": DataType.String, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.AutoComplete },
            { "fieldDisplayName": "", "fieldName": "conversion", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.AutoComplete },
            { "fieldDisplayName": "", "fieldName": "unit", "dataType": DataType.String, "format": "", "align": "center", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "", "fieldName": "quantityAdjustment", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategory", "dataType": DataType.Object, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
            { "fieldDisplayName": "", "fieldName": "unitCost", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        ];

        // order appropriate for the rest        
        const genericColInfos2 = [
            { "fieldDisplayName": "", "fieldName": "conversion", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.AutoComplete },
            { "fieldDisplayName": "", "fieldName": "unit", "dataType": DataType.String, "format": "", "align": "center", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "", "fieldName": "code", "dataType": DataType.String, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.AutoComplete },
            { "fieldDisplayName": "", "fieldName": "rate", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategory", "dataType": DataType.Object, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
            { "fieldDisplayName": "", "fieldName": "unitCost", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        ];


        //let columnInfos: ColumnInfo[] = [];
        const columnInfos = [];
        let genericColInfos = genericColInfos2;
        if (this.isMaterialCostType(costType))
            genericColInfos = genericColInfos1;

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
        return this. getColumnInfosForCostType2(costType);
        
        const labeqColInfo = [
            { "fieldDisplayName": "Productivity", "fieldName": "conversion", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Productivity Unit", "fieldName": "unit", "dataType": DataType.String, "align": "center", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
            { "fieldDisplayName": "Crew", "fieldName": "code", "dataType": DataType.String, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.AutoComplete },
            { "fieldDisplayName": "Rate", "fieldName": "rate", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategory", "dataType": DataType.Object, "format": "", "align": "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
            { "fieldDisplayName": "Unit Cost", "fieldName": "unitCost", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        ];

        const matColInfo = [
            { "fieldDisplayName": "Price", "fieldName": "rate", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Price Link", "fieldName": "code", "dataType": DataType.String, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Conversion", "fieldName": "conversion", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Unit", "fieldName": "unit", "dataType": DataType.String, "format": "", "align": "center", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Waste", "fieldName": "quantityAdjustment", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategory", "dataType": DataType.Object, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
            { "fieldDisplayName": "Unit Cost", "fieldName": "unitCost", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        ];
                
        const subsColInfo = [
            { "fieldDisplayName": "Productivity", "fieldName": "conversion", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
            { "fieldDisplayName": "Productivity Unit", "fieldName": "unit", "dataType": DataType.String, "align": "center", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
            { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategory", "dataType": DataType.Object, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
            { "fieldDisplayName": "Unit Cost", "fieldName": "unitCost", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        ];

        const otherColInfo = [
            { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategory", "dataType": DataType.Object, "format": "", "align": "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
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

    // this is temp hack stuff
    isLaborCostType(costType: CostType): boolean {
        //return costType.class == CostClass.Labor; 
        return costType.code.indexOf("Labor") >= 0 ; 
    }

    isEquipmentCostType(costType: CostType): boolean {
        return costType.code.indexOf("Equip") >= 0; 
    }

    isMaterialCostType(costType: CostType): boolean {
        return costType.code.indexOf("Material") >= 0; 
    }

    isSubcontractorCostType(costType: CostType): boolean {
        return costType.code.indexOf("Subcon") >= 0; 
    }

    isOtherCostType(costType: CostType): boolean {
        return ! (this.isLaborCostType(costType) || this.isEquipmentCostType(costType) || this.isMaterialCostType(costType) || this.isSubcontractorCostType(costType)); 
    }
}

export class ProductivityUnits {
    // TODO: this is temp hack, if we support this we will find a place for this
    static list = [{id: "qty/time", name: "qty/time"}, {id: "time/qty", name: "time/qty"}, ];
}


