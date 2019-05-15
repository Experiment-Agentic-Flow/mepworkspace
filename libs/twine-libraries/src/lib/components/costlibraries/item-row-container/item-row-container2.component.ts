import { Component, Input, ViewChild, OnInit, Output, EventEmitter } from "@angular/core"
import { TabsComponent } from "../../../common/tabs/TabsComponent"
import { ItemVM as Item } from "apps/twineui/src/app/viewModel/item";
import { CostVM as CostItem} from "apps/twineui/src/app/viewModel/cost";
import { CostTypeVM as CostType } from "apps/twineui/src/app/viewModel/costtype";
import { WbsTypeVM as WbsType } from "apps/twineui/src/app/viewModel/wbstype";
import { WbsVM as WbsItem } from "apps/twineui/src/app/viewModel/wbs";
//import { ItemColumn } from "../ItemsContainer/ItemsContainerComponent";
import { ItemRow } from "./item-row";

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
    @Input() testItemUniqueItemCode: {exists: (value: string) => boolean}; 

    public unitSearchProvider; // TODO
    public item: Item;

     ngOnInit() {
        if (this.itemRow)
            this.item = this.itemRow.item;

        this.systemCostTypes = this.library.systemCostTypes;

        let id = "";
        if (this.item)
            id = this.item.id;
        else
            id = "0";

        console.log("ngOnInit ItemRowContainerComponent: item.id=" + id);
    }
    }

    onExpandCollapseClick() {
        this.isExpanded = !this.isExpanded;
        this.itemRow.isSelected = true;
    }

    //TODO: decide if the ItemsContainer is responsible for talking to the persist layer or if the ItemRowContainer is
    // For now, we are doing it here

    costItemFieldChanged(itemRow: ItemRow, costItem: CostItem, fieldName: string) {
        // TODO save the change to persist
        alert(`pretend we saved-to-persist the change to the '${costItem.costType.name}.${fieldName}' of the item '${this.item.description}'`); 
    }

    costItemAdded(itemRow: ItemRow, costType: CostType) {
        const costItem = new CostItem();
        costItem.costType = costType;
        this.item.costs[costType.code] = costItem;
        
        // TODO save the change to persist
        alert(`pretend we saved-to-persist the addition of the CostType '${costType.name}' of the item '${this.item.description}'`); 
        this.applyCostItemsChange();
    }
    
    costItemRemoved(itemRow: ItemRow, costType: CostType) {
        delete(this.item.costs[costType.code]);

         // TODO save the change to persist
         alert(`pretend we saved-to-persist the removal of the CostType '${costType.name}' of the item '${this.item.description}'`); 
         this.applyCostItemsChange();
    }

    private applyCostItemsChange() {
        const costItems = [];
        Object.keys(this.item.costs).forEach(key => {
            costItems.push(this.item.costs[key]);
        });
        
        this.itemRow.loadItemRowCostItems(costItems);
    }


    itemFieldChanged(item: Item, fieldName: string) {
        // TODO save the change to persist
        alert(`pretend we saved-to-persist the change to the '${fieldName}' of the item '${item.description}'`); 
    }

    grandCostItemFieldChanged(itemRow: ItemRow, grandCostItem: GrandCostItem, fieldName: string) {
        // TODO save the change to persist
        const costCenterPrefix = grandCostItem.costCenter ? grandCostItem.costCenter.name + "." : "";
        alert(`pretend we saved-to-persist the change to the '${costCenterPrefix}${fieldName}' of the item '${this.item.description}'`); 
    }

    wbsItemAssigned(item: Item, wbsItem: WbsItem) {
        // TODO save the change to persist
        alert(`pretend we saved-to-persist the change to the '${wbsItem.wbsType.name}' of the item '${item.description}'`); 
    }
    
 }
