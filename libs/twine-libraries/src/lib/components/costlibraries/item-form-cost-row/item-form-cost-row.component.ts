import { Component, Input, Output, EventEmitter, OnInit, OnChanges, OnDestroy, SimpleChanges, SimpleChange } from "@angular/core";
import { ItemVM as Item } from "apps/twineui/src/app/viewModel/item";
import { CostVM as CostItem } from "apps/twineui/src/app/viewModel/cost";
//import { CostTypeDto as CostType } from "apps/twineui/src/app/dto/costtype";
import { ItemRow } from "../ItemRowContainer/item-row";
import { WbsVM as WbsItem } from "apps/twineui/src/app/viewModel/wbs";
//import { ItemVM as Item } from "apps/twineui/src/app/viewModel/item";
import { Observable, Subscription } from "rxjs";
import { DataType } from 'wijmo/wijmo';
import { FieldUtils } from '../../../utils/fieldutils/fieldutils'
//import { NameSearchType, SearchProvider, SuggestionSelection } from "../common/components/autoComplete/SearchProviders"
import { DataEntryLogic, DataEntryInfo, DataEntryMode } from "../../../common/DataEntryLogic";
import { CostTypeVM as CostType} from "apps/twineui/src/app/viewModel/costtype";
//import { ColumnInfo } from 'app/estimating/spreadsheet/view/ViewInfo'
import { CostLibraryItemService } from "libs/twine-persist/src/lib/costlibraries/services/costlibraryitem.service";
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { ItemUpdate } from "../ItemRowContainer/item-row";
import { RecalcOnChanges } from "./recalc-on-changes";

@Component({
    selector: "item-form-cost-row",
    templateUrl: "./item-form-cost-row.component.html",
    styleUrls: [
        "./item-form-cost-row.component.css"
    ]
})
export class ItemFormCostRowComponent implements OnChanges, OnDestroy {
    @Input() item: Item; 
    @Input() costItem: CostItem;
    @Input() itemRow: ItemRow;
    @Input() jobCostCategoryWbsItems: WbsItem[];
    @Input() updated$: Observable<ItemUpdate<CostItem>>;
    @Output() fieldChanged = new EventEmitter<object>();
 
    public costType: CostType;
    
    public columnInfos: any[];// TODO: find a place for ColumnInfo[];
    public includeJcc = true; 
    public dataEntryLogics: DataEntryLogic[];
    public label: string;
    public iconName: string;
    public hasProductivity: boolean;
    public prodUnits:  {id: string, name: string}[]; 
    private _updatedSubscription: Subscription;

    constructor(private itemService: CostLibraryItemService) {
        this.prodUnits = ProductivityUnits.list;
        this.label = "";
        this.iconName = "";
        this.columnInfos = [];
        this.dataEntryLogics = [];
    }

    ngOnChanges(changes: SimpleChanges) {
      let nameof = <T>(name: keyof T) => name;
      const keys = Object.keys(changes);
        //console.log("ItemFormCostRowComponent ngOnChanges:" + JSON.stringify(Object.keys(changes)));
        if (keys.any(key => key == nameof<ItemFormCostRowComponent>("item") || key == nameof<ItemFormCostRowComponent>("costItem")))
            this.initFromInputs();
        
        if (this.costItem && keys.any(key => key === nameof<ItemFormCostRowComponent>("updated$"))) 
            this.initFromUpdated();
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
        this.unsubscribeUpdated();

        if  ( ! this.updated$)
          return;

          this._updatedSubscription = this.updated$.subscribe(update => {
            if (update.item === this.costItem) {
                this.dataEntryLogics.forEach(logic => {
                    if ( ! update.fieldName || update.fieldName === logic.dataEntryInfo.fieldName)
                        logic.update(this.costItem[logic.dataEntryInfo.fieldName]);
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
        this.label = this.costType.name;
        if (this.costItem && this.costItem.costCenter)
            this.label += " (" + this.costItem.costCenter.name + ")";
    }

    initFromInputs() {
        let nameof = <T>(name: keyof T) => name;
        this.includeJcc = this.jobCostCategoryWbsItems && this.jobCostCategoryWbsItems.length > 0;
        this.dataEntryLogics.clear();
        
        if (this.costItem) {
            this.costType = this.costItem.costType;
            //this.costCenter = this.costItem.costCenter;

            this.columnInfos = ItemFormCostRowColumns.getColumnInfosForCostType(this.costType);
            this.hasProductivity = this.costTypeHasProductivity(this.costType);

            this.setLabel();
            this.iconName = this.costType.iconName;

            const entries: DataEntryInfo[] = [];
 
            this.columnInfos.forEach(columnInfo => {
                const entry = new DataEntryInfo(columnInfo.dataEntryMode, columnInfo.fieldName, columnInfo.dataType, columnInfo.fieldDisplayName, columnInfo.width, columnInfo.align, columnInfo.format);
                entries.push(entry);
            });

            // create the DataEntryLogic from each of the entries that describe a control
            entries.forEach(entry => {
                const elementId = this.generateElementId(entry.fieldName);
                const isJcc = nameof<CostItem>("jobCostCategory") === entry.fieldName;
                const addThisColumn = isJcc ? this.includeJcc : true; // we won't show JCC  combos if the user has no jcc defined
                
                if (addThisColumn) {
                    let value = FieldUtils.getFieldValue(this.costItem, entry.fieldName);

                    // Apply to all CT, even custom ones
                    // TODO: Remove when not needed
                    const isCode = entry.fieldName === nameof<CostItem>("code");
                    if (isCode) {
                        value = "Coming Soon...";
                    }
                    
                    if (value == undefined) {
                        value = FieldUtils.defaultValueFromDataType(entry.dataType);
                    }

                    const logic = new DataEntryLogic(elementId, value, entry, this.valueChanged);
                    
                    logic.noBorder = false;

                    if (isJcc)
                        this.setupJobCostCategory(logic);
                    else if (entry.fieldName === nameof<CostItem>("unit")) {
                        if (ItemFormCostRowColumns.isMaterialCostType(this.costItem.costType) || !this.hasProductivity) {
                            logic.setupUints(this.itemRow.collections.units);
                        } else {
                            this.setupProdUnits(logic);
                        }
                    } else if (isCode) {
                        // TODO: Remove when not needed
                        logic.disabled = true;
                    }
                
                    this.dataEntryLogics.push(logic);
                    logic.item = this.item;
                }
            });
        }
    }

     // the callback function for handling changes
     private valueChanged = (id: string, fieldName: string, dataType: DataType, newValue: any) => {
        let nameof = <T>(name: keyof T) => name;

        // is unit is a produnit, then newValue is id of combobox entries
        if (fieldName === nameof<CostItem>("unit") && this.hasProductivity) {
            const match = this.prodUnits.firstOrDefault(u => u.id === newValue);
            if (match)
                newValue = match.name;
        }

        let oldValue = FieldUtils.getFieldValue(this.costItem, fieldName);
        if (oldValue == undefined)
            oldValue = FieldUtils.defaultValueFromDataType(dataType);

        if (oldValue !== newValue) {
            const patch = new JsonPatch();
            // new code to call the service
            const costPath = FieldUtils.composeCostPath(this.costType, this.costItem.costCenter, fieldName);
            // TODO: Double check any missing props
            patch.replace(costPath, newValue);

            let recalcChanges = RecalcOnChanges.recalcCostItem(this.costItem, fieldName, newValue);
            
            // TODO: remove this once we have SignalR or whatever working - service should do this recalc as well and
            // send the changes.  Important to send service only user-instigated changes (not recalc changes) so we can correctly 
            // record history
            Object.keys(recalcChanges).forEach(key => {
                //let recalcChange = recalcChanges[key];
                //let newValueRecalc = recalcChange.currentValue;
                let newValueRecalc = recalcChanges[key];
                const costPath = FieldUtils.composeCostPath(this.costType, this.costItem.costCenter, key);
                patch.replace(costPath, newValueRecalc);
            });

            this.itemService.update(this.item.id, patch).subscribe(nullReturned => {
                console.log("itemService patch succeeded: " + JSON.stringify(patch));
                
                FieldUtils.setFieldValue(this.costItem, fieldName, newValue);
                
                 // we still tell the parent of this component about change in case it is interested (and it is)
                 const values = {};
                 values[fieldName] = newValue;

                 Object.keys(recalcChanges).forEach(key => {
                    //let recalcChange = recalcChanges[key];
                    //let newValueRecalc = recalcChange.currentValue;
                    let newValueRecalc = recalcChanges[key];
                    FieldUtils.setFieldValue(this.costItem, key, newValueRecalc);
                    values[key] = newValueRecalc;
                 });
  

                 this.fieldChanged.emit(values);
            },
            error => {
                // TODO: show error state
                console.log("itemService patch failed: " + error);
                console.log("     Patch data: " + JSON.stringify(patch));
                });
        }
    }

    get costLabelId(): string {
        return this.generateElementId("COSTLABEL");
    }

    // this is handy also for unit testing
    public generateElementId(fieldName: string): string {
        let id = "";

        if (this.item)
            id = this.item.id;

        let appendCostCenterName = "";
        if (this.costItem.costCenter)
            appendCostCenterName = "_" + this.costItem.costCenter.name;

        return `item:${id}:cost:${this.costType.code}${appendCostCenterName}:${fieldName}`;
    }

    private costTypeHasProductivity(costType: CostType) {
        //if (costType.hasProductivity)
        //    return true;

        // various hacks
        if (costType.displayNameConversion && costType.displayNameConversion.indexOf("Prod") != -1)
            return true;

        return ItemFormCostRowColumns.isLaborCostType(costType)  || ItemFormCostRowColumns.isEquipmentCostType(costType) || ItemFormCostRowColumns.isSubcontractorCostType(costType); 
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

    setupJobCostCategory(jccLogic: DataEntryLogic) {
        if (jccLogic && jccLogic.dataEntryInfo.dataEntryMode === DataEntryMode.ComboBox) {
            // jccLogic.comboBoxSelectedId = this.costItem.jobCostCategoryId;
            jccLogic.comboBoxSelectedId = this.costItem.jobCostCategory ? this.costItem.jobCostCategory.id : "";
            jccLogic.comboBoxSource = this.jobCostCategoryWbsItems;
        }
    }
}

// this caches the columsn that get build by costtype so we don't have to do it every time
class ItemFormCostRowColumns {
    // order appropriate for material        
    static genericColInfos1 = [
        { "fieldDisplayName": "", "fieldName": "rate", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": "code", "dataType": DataType.String, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": "conversion", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": "unit", "dataType": DataType.String, "format": "", "align": "center", "width": 150, "dataEntryMode": DataEntryMode.AutoComplete },
        { "fieldDisplayName": "", "fieldName": "quantityAdjustment", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategory", "dataType": DataType.Object, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
        { "fieldDisplayName": "", "fieldName": "unitCost", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
    ];

    // order appropriate for the rest        
    static genericColInfos2 = [
        { "fieldDisplayName": "", "fieldName": "conversion", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": "unit", "dataType": DataType.String, "format": "", "align": "center", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
        { "fieldDisplayName": "", "fieldName": "code", "dataType": DataType.String, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "", "fieldName": "rate", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
        { "fieldDisplayName": "Job Cost Category", "fieldName": "jobCostCategory", "dataType": DataType.Object, "align": "left", "width": 150, "dataEntryMode": DataEntryMode.ComboBox },
        { "fieldDisplayName": "", "fieldName": "unitCost", "dataType": DataType.Number, "format": "N2", "align": "right", "width": 150, "dataEntryMode": DataEntryMode.TextInput },
    ];

    static mapCostTypesToColumnsCache = new Map<string, any[]>();

    // this is an idea for how to build the field list based on what is defined in the CostType "DisplayNameXXX fields.
    static getColumnInfosForCostType(costType: CostType): any[] {//ColumnInfo[] {
        let columnInfos = ItemFormCostRowColumns.mapCostTypesToColumnsCache.get(costType.code);

        if (columnInfos)
            return columnInfos;

        let genericColInfos = ItemFormCostRowColumns.genericColInfos2;
        if (ItemFormCostRowColumns.isMaterialCostType(costType))
            genericColInfos = ItemFormCostRowColumns.genericColInfos1;

        columnInfos = [];
        for (const genericColInfo of genericColInfos) {
            const columnInfo = { fieldDisplayName: ""};
            let fieldDisplayName = genericColInfo.fieldDisplayName;

            if ( ! fieldDisplayName)
                fieldDisplayName = FieldUtils.displayNameFromFieldName(costType, genericColInfo.fieldName);

            if (fieldDisplayName)
            {
                Object.assign(columnInfo, genericColInfo);
                columnInfo.fieldDisplayName = fieldDisplayName;
                columnInfos.push(columnInfo);
            }
        }
        
        ItemFormCostRowColumns.mapCostTypesToColumnsCache.set(costType.code, columnInfos);

        return columnInfos;
    }
/*
    getColumnInfosForCostType2(costType: CostType): any[] {//ColumnInfo[] {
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
    */

    // this is temp hack stuff
    static isLaborCostType(costType: CostType): boolean {
        //return costType.class == CostClass.Labor; 
        return costType.code.indexOf("Labor") >= 0 ; 
    }

    static isEquipmentCostType(costType: CostType): boolean {
        return costType.code.indexOf("Equip") >= 0; 
    }

    static isMaterialCostType(costType: CostType): boolean {
        return costType.code.indexOf("Material") >= 0; 
    }

    static isSubcontractorCostType(costType: CostType): boolean {
        return costType.code.indexOf("Subcon") >= 0; 
    }

    static isOtherCostType(costType: CostType): boolean {
        return ! (ItemFormCostRowColumns.isLaborCostType(costType) || ItemFormCostRowColumns.isEquipmentCostType(costType) || ItemFormCostRowColumns.isMaterialCostType(costType) || this.isSubcontractorCostType(costType)); 
    }
}

export class ProductivityUnits {
    // TODO: this is temp hack, if we support this we will find a place for this
    static list = [{id: "qty/time", name: "qty/time"}, {id: "time/qty", name: "time/qty"}, ];
}


export class Recalc {

  static recalcCostItem(fieldName: string, costItem: CostItem, newValue: number): SimpleChanges {
    let nameof = <T>(name: keyof T) => name;
    let changes: SimpleChanges = {};

      switch (fieldName) {
          case nameof<CostItem>("rate"):
          {
              let newUnitCost = costItem.rate * Object.defaultIfUndefined<number>(costItem.conversion, 0);
              let oldUnitCost = Object.defaultIfUndefined<number>(costItem.unitCost, 0);
              if (newUnitCost != oldUnitCost)
                  changes.unitCost = new SimpleChange(oldUnitCost, newUnitCost, false);

              break;
          }

          case nameof<CostItem>("conversion"):
          {
              if (costItem.rate != 0 && costItem.rate != undefined) {
                  let newUnitCost = costItem.rate * Object.defaultIfUndefined<number>(costItem.conversion, 0);
                  let oldUnitCost = Object.defaultIfUndefined<number>(costItem.unitCost, 0);
                  if (newUnitCost != oldUnitCost)
                    changes.unitCost = new SimpleChange(oldUnitCost, newUnitCost, false);
              }

              break;
          }
  
          case nameof<CostItem>("unitCost"):
          {
              if (costItem.rate != 0 && costItem.rate != undefined) {
                  let newConversion = costItem.unitCost / costItem.rate;
                  let oldConversion = Object.defaultIfUndefined<number>(costItem.conversion, 0);
                  if (newConversion != oldConversion)
                      changes.conversion = new SimpleChange(oldConversion, newConversion, false);
              }
              break;
          }
      }

      return changes;
  }
}

