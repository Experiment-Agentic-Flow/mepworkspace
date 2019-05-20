import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from "@angular/core";
import { ItemVM as Item } from "apps/twineui/src/app/viewModel/item";
import { CostCenterVM as CostCenter } from "apps/twineui/src/app/viewModel/costcenter";
import { throwError, Observable } from "rxjs";
import { catchError } from "rxjs/operators";
import { DataType } from 'wijmo/wijmo';
import { DataEntryLogic, DataEntryInfo, DataEntryMode } from "../../../common/DataEntryLogic";
import { GrandCostItem} from "../itemRowContainer/item-row";

@Component({
    selector: "item-form-grand-row", // [] is required in selector for the component to be used as table row
    templateUrl: "./item-form-grand-row.component.html",
    styleUrls: [
        "./item-form-grand-row.component.css"
    ]
})
export class ItemFormGrandRowComponent implements OnInit, OnChanges {
    @Input() item: Item;  // not sure if we will need this
    @Input() grandCostItem: GrandCostItem;
    @Output() fieldChanged = new EventEmitter<string>();
 
    public costCenter: CostCenter;
    
    public dataEntryLogics: DataEntryLogic[];
    public label: string;
    public width = 100;
    private nameof = <T>(name: keyof T) => name;

    constructor() {
        this.label = "";
        this.width = 150;
    }

    ngOnChanges(changes: SimpleChanges) {
        //console.log("ItemFormGrandRowComponent ngOnChanges:" + JSON.stringify(Object.keys(changes)));
        if (Object.keys(changes).any(key => key == this.nameof<ItemFormGrandRowComponent>("item") || key == this.nameof<ItemFormGrandRowComponent>("grandCostItem")))
            this.initFromInputs();
    }

    ngOnInit() {
    }

    
    initFromInputs() {

        if (this.grandCostItem) {
            this.costCenter = this.grandCostItem.costCenter;

            this.label = "Grand";
            if (this.costCenter)
                this.label += " (" + this.costCenter.name + ")";
    
            this.dataEntryLogics = [];
            
            const entries: DataEntryInfo[] = [];
 
            if (this.grandCostItem.displayNameUnitCost) {
                let textInputLabel = this.grandCostItem.displayNameUnitCost;
                //if (this.costCenter)
                //    textInputLabel += " (" + this.costCenter.name + ")";

                const entryGrand = new DataEntryInfo(DataEntryMode.TextInput, this.nameof<GrandCostItem>("unitCost"), DataType.Number, textInputLabel, this.width);
                entries.push(entryGrand);
            }
            if (this.grandCostItem.displayNameTotal) {
                let textInputLabel = this.grandCostItem.displayNameTotal;
                // if (this.costCenter)
                //     textInputLabel += " (" + this.costCenter.name + ")";

                const entryGrand = new DataEntryInfo(DataEntryMode.TextInput, this.nameof<GrandCostItem>("total"), DataType.Number, textInputLabel, this.width);
                entries.push(entryGrand);
            }

            // create the DataEntryLogic from each of the entries that describe a control
            entries.forEach(entry => {
                const elementId = this.generateElementId(entry.fieldName);
                
                let value = this.getFieldValue(this.grandCostItem, entry.fieldName);
                    
                if (value == undefined) {
                    value = this.defaultValueFromDataType(entry.dataType);
                }
                    
                const logic = new DataEntryLogic(elementId, value, entry, this.valueChanged);

                this.dataEntryLogics.push(logic);
            });
        }
    }

    // the callback function for handling changes
    private valueChanged = (id: string, fieldName: string, dataType: DataType, newValue: any) => {
        let oldValue = this.getFieldValue(this.grandCostItem, fieldName);
        if (oldValue == undefined)
            oldValue = this.defaultValueFromDataType(dataType);

        if (oldValue !== newValue) {
            this.setFieldValue(this.grandCostItem, fieldName, newValue);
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

        return `item-${id}-grand-${fieldName}` + appendCostCenterName;
    }

    private getFieldValue(item: Object, fieldName: string /*, dataType: DataType*/): number |string | boolean | Date {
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
}


