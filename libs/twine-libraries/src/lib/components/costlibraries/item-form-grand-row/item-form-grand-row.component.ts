import { Component, Input, Output, EventEmitter, OnInit, OnChanges, OnDestroy, SimpleChanges } from "@angular/core";
import { Item } from "libs/twine-libraries/src/lib/models/viewmodel/item";
import { CostCenter } from "libs/twine-libraries/src/lib/models/viewmodel/costcenter";
import { throwError, Observable, Subscription } from "rxjs";
import { catchError } from "rxjs/operators";
import { DataType } from '@grapecity/wijmo';
import { FieldUtils } from '../../../utils/fieldutils/fieldutils'
import { DataEntryLogic, DataEntryInfo, DataEntryMode } from "../../../common/DataEntryLogic";
import { GrandCostItem} from "../ItemRowContainer/item-row";
import { ItemUpdate } from "../ItemRowContainer/item-row";
import { TranslocoService } from '@ngneat/transloco';

@Component({
    selector: "item-form-grand-row", // [] is required in selector for the component to be used as table row
    templateUrl: "./item-form-grand-row.component.html",
    styleUrls: [
        "./item-form-grand-row.component.css"
    ]
})
export class ItemFormGrandRowComponent implements OnInit, OnChanges, OnDestroy {
    @Input() item: Item;  // not sure if we will need this
    @Input() grandCostItem: GrandCostItem;
    @Input() updated$: Observable<ItemUpdate<GrandCostItem>>;    
    @Output() fieldChanged = new EventEmitter<object>();
    
    public dataEntryLogics: DataEntryLogic[];
    public label: string;
    public width = 100;
    private _updatedSubscription: Subscription;
    private nameof = <T>(name: keyof T) => name;

    constructor(private readonly translation: TranslocoService) {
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

    ngOnDestroy() {
        this.unsubscribeUpdated();
    }

    unsubscribeUpdated() {
        // because we are using virtual scrolling, we have to be prepared to reload when a new item is switched in  
        if (this._updatedSubscription) {
            this._updatedSubscription.unsubscribe();       
            this._updatedSubscription = undefined;
        }
    }
  
    initFromUpdated() {
        // because we are using virtual scrolling, we have to be prepared to reload when a new item is switched in  
        this.unsubscribeUpdated();
        if  ( ! this.updated$)
          return;
          
        this._updatedSubscription = this.updated$.subscribe(update => {
            if (update.item === this.grandCostItem) {
                this.dataEntryLogics.forEach(logic => {
                    if ( ! update.fieldName || update.fieldName === logic.dataEntryInfo.fieldName)
                        logic.update(this.grandCostItem[logic.dataEntryInfo.fieldName]);
                });
                
                if (update.fieldName === Item.KeyCostCenterId) {
                    this.setLabel();
                }
            }
        },
        error => {
            console.log(error);
        });
    }

    private setLabel() {
        this.label = this.translation.translate('itemFormGrandRow.grand');
        if (this.grandCostItem && this.grandCostItem.costCenter)
            this.label += " (" + this.grandCostItem.costCenter.name + ")";
    }

    initFromInputs() {
        if (this.grandCostItem) {
            this.setLabel();
            this.dataEntryLogics = [];
            
            const entries: DataEntryInfo[] = [];
 
            if (this.grandCostItem.displayNameUnitCost) {
                let textInputLabel = this.grandCostItem.displayNameUnitCost;
                //if (this.costCenter)
                //    textInputLabel += " (" + this.costCenter.name + ")";

                const entryGrand = new DataEntryInfo(DataEntryMode.TextInput, this.nameof<GrandCostItem>("unitCost"), DataType.Number, textInputLabel, this.width);
                entryGrand.isReadOnly = true;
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
                logic.item = this.item;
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
        if (this.grandCostItem.costCenter)
            appendCostCenterName = "_" + this.grandCostItem.costCenter.name;

        return `item:${id}:grand:${fieldName}` + appendCostCenterName;
    }
}


