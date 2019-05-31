import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from "@angular/core";
import { ItemVM as Item } from "apps/twineui/src/app/viewModel/item";
import { CostCenterVM as CostCenter } from "apps/twineui/src/app/viewModel/costcenter";
import { throwError, Observable } from "rxjs";
import { catchError } from "rxjs/operators";
import { DataType } from 'wijmo/wijmo';
import { FieldUtils } from '../../../utils/fieldutils/fieldutils'
import { DataEntryLogic, DataEntryInfo, DataEntryMode } from "../../../common/DataEntryLogic";
import { GrandCostItem} from "../ItemRowContainer/item-row";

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
    @Input() updated$: Observable<{item: GrandCostItem, fieldName: string}>;    
    @Output() fieldChanged = new EventEmitter<object>();
 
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
        const keys = Object.keys(changes);
        if (keys.any(key => key === this.nameof<ItemFormGrandRowComponent>("item") || key === this.nameof<ItemFormGrandRowComponent>("grandCostItem")))
            this.initFromInputs();
        
        if (this.grandCostItem && keys.any(key => key === this.nameof<ItemFormGrandRowComponent>("updated$"))) 
            this.initFromUpdated();
    }

    ngOnInit() {
    }

    initFromUpdated() {
        this.updated$.subscribe(itemAndFieldName => {
            if (itemAndFieldName.item === this.grandCostItem) {
                this.dataEntryLogics.forEach(logic => {
                    if (itemAndFieldName.fieldName === logic.dataEntryInfo.fieldName)
                        logic.update(this.grandCostItem[logic.dataEntryInfo.fieldName]);
                });           
            }
        },
        error => {
            console.log(error);
        });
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
                
                let value = FieldUtils.getFieldValue(this.grandCostItem, entry.fieldName);
                    
                if (value == undefined) {
                    value = FieldUtils.defaultValueFromDataType(entry.dataType);
                }
                    
                const logic = new DataEntryLogic(elementId, value, entry, this.valueChanged);

                this.dataEntryLogics.push(logic);
            });
        }
    }

    // the callback function for handling changes
    private valueChanged = (id: string, fieldName: string, dataType: DataType, newValue: any) => {
        let oldValue = FieldUtils.getFieldValue(this.grandCostItem, fieldName);
        if (oldValue == undefined)
            oldValue = FieldUtils.defaultValueFromDataType(dataType);

        if (oldValue !== newValue) {
            const values = {};
            FieldUtils.setFieldValue(values, fieldName, newValue);
            this.fieldChanged.emit(values);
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
}


