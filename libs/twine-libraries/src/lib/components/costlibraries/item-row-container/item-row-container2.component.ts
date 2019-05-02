import { Component, Input, ViewChild, OnInit, Output, EventEmitter } from "@angular/core"
import { TabsComponent } from "../../../common/tabs/TabsComponent"
import { ItemVM } from "apps/twineui/src/app/viewModel/item";
import { CostVM as CostItem} from "apps/twineui/src/app/viewModel/cost";
import { CostTypeVM as CostType } from "apps/twineui/src/app/viewModel/costtype";
import { WbsTypeVM as WbsType } from "apps/twineui/src/app/viewModel/wbstype";
import { WbsVM } from "apps/twineui/src/app/viewModel/wbs";
//import { ItemColumn } from "../ItemsContainer/ItemsContainerComponent";
import { ItemRow } from "../item-form-item-row/item-form-item-row.component";

@Component({
    selector: "item-row-container2",
    templateUrl: "./item-row-container2.component.html",
    styleUrls: [
        "./item-row-container2.component.css"
    ]
})
export class ItemRowContainer2Component implements OnInit {
    // Mainly for test
    @ViewChild(TabsComponent) tabsComp: TabsComponent;


    isExpanded: boolean = false;

    @Input() itemRow: ItemRow;
    @Input() systemCostTypes: CostType[];
    @Input() itemColumnInfos: {fieldName: string, width: string}[];  //optional
    @Input() testItemUniqueKey: {exists: (value: string) => boolean}; 
    @Output() buttonPushed = new EventEmitter<string>();

    public unitSearchProvider;
    public item: ItemVM;

     ngOnInit() {
        this.item = this.itemRow.item;

        const costItems = [];
        if (this.itemRow.item.costs) {
            Object.keys(this.itemRow.item.costs).forEach(key => {
                costItems.push(this.itemRow.item.costs[key]);
            });
        }
        
        this.itemRow.loadItemRowCostItems(costItems);

        const wbsItems = [];
        if (this.itemRow.item.wbses) {
            Object.keys(this.itemRow.item.wbses).forEach(key => {
                wbsItems.push(this.itemRow.item.wbses[key]);
            });
        }
        this.itemRow.loadItemRowWbsItems(wbsItems);

    }

    // enterEditMode() {
    //     this.editModeChange.emit(this.itemRow);
    // }

    // exitEditMode() {
    //     this.editModeChange.emit(undefined);
    // }

    costFieldChanged(costItem: CostItem, fieldName: string) {
        // TODO save the change to persist
        alert(`pretend we saved-to-persist the change to the '${costItem.costType.name}.${fieldName}' of the item '${this.item.description}'`); 
    }

    costItemAdded(costType: CostType) {
        const costItem = new CostItem();
        costItem.costType = costType;
        this.item.costs[costType.code] = costItem;
        
        // TODO save the change to persist
        alert(`pretend we saved-to-persist the addition of the CostType '${costType.name}' of the item '${this.item.description}'`); 
        this.costItemsChanged();
    }
    
    costItemRemoved(costType: CostType) {
        delete(this.item.costs[costType.code]);

         // TODO save the change to persist
         alert(`pretend we saved-to-persist the removal of the CostType '${costType.name}' of the item '${this.item.description}'`); 
         this.costItemsChanged();
    }

    private costItemsChanged() {
        const costItems = [];
        Object.keys(this.item.costs).forEach(key => {
            costItems.push(this.item.costs[key]);
        });
        
        this.itemRow.loadItemRowCostItems(costItems);
    }


    itemFieldChanged(fieldName: string) {
        // TODO save the change to persist
        alert(`pretend we saved-to-persist the change to the '${fieldName}' of the item '${this.item.description}'`); 
    }

    wbsItemAssigned(wbsItem: WbsVM) {
        // TODO save the change to persist
        alert(`pretend we saved-to-persist the change to the '${wbsItem.wbsType.name}' of the item '${this.item.description}'`); 
    }
    
 }
