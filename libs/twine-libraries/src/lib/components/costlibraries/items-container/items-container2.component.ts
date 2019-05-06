import { Component, Input, ViewChild, OnInit } from "@angular/core"
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { CostTypeVM } from "apps/twineui/src/app/viewModel/costtype";
import { CostVM as CostItem} from "apps/twineui/src/app/viewModel/cost";
import { CostTypeVM as CostType } from "apps/twineui/src/app/viewModel/costtype";
import { WbsVM as WbsItem } from "apps/twineui/src/app/viewModel/wbs";
import { ItemRow } from "../item-row-container/item-row";

@Component({
    selector: "items-container2",
    templateUrl: "./items-container2.component.html",
    styleUrls: [
        "./items-container2.component.css"
    ]
})

export class ItemsContainer2Component implements OnInit {
    
    @Input() library: LibraryDataVM;
    @Input() systemCostTypes: CostTypeVM[];

    itemColumnInfos: {fieldName: string, fieldDisplayName: string, width: number}[] = [
        {fieldName: "code", fieldDisplayName: "Item Code", width: 150},
        {fieldName: "description", fieldDisplayName: "Description", width: 500},
        {fieldName: "takeoffUnit", fieldDisplayName: "Takeoff Unit", width: 150},
        {fieldName: "formulaId", fieldDisplayName: "Formula", width: 250},
        {fieldName: "costTypes", fieldDisplayName: "Cost Types", width: 250},
    ];

    public itemRows: ItemRow[] = [];
    public testItemUniqueItemCode = new TestCollectionField<ItemRow>(this.itemRows, (itemRow: ItemRow, code: string) => itemRow.item.code === code);

    ngOnInit() {
        const formulas: {id: string, name: string}[] = [];
        const jobCostCategoryWbsType = this.library.wbsTypes.firstOrDefault(wt => wt.isJobCostCategory);
        let jobCostCategoryWbsItems: WbsItem[] = [];
        
        if (jobCostCategoryWbsType)
            jobCostCategoryWbsItems = jobCostCategoryWbsType.wbses || [];

        // TODO: remove this mock data
        formulas.push({id: "1", name: "Slab Area"});
        formulas.push({id: "2", name: "Slab Volume"});


        this.library.items.forEach( item => {
            const itemRow = new ItemRow(item);
            
            itemRow.libraryCollections.jobCostCategoryWbsItems = jobCostCategoryWbsItems;
            itemRow.libraryCollections.formulas = formulas;

            this.itemRows.push(itemRow);
        });
    }
    
    get itemsHeight(): string {
        return "800px";

    // let div = document.getElementById("items-list");
    // if (div)
    // {
    //   let top = div.offsetTop;
    //   let client = window.innerHeight;
    //   let height = client - top - 128;
    //   //alert("hey " + top + "  " + client + "  " + height);
    //   return height + "px";
    // }

    // return "40px";
    }


    /* 
    TODO: decide if the ItemsContainer is responsible for talking to the persist layer or if the ItemRowContainer is
    costItemFieldChanged(itemRow: ItemRow, costItem: CostItem, fieldName: string) {
        // TODO save the change to persist
        alert(`pretend we saved-to-persist the change to the '${costItem.costType.name}.${fieldName}' of the item '${itemRow.item.description}'`); 
    }

    costItemAdded(itemRow: ItemRow, costType: CostType) {
        const costItem = new CostItem();
        costItem.costType = costType;
        itemRow.item.costs[costType.code] = costItem;
        
        // TODO save the change to persist
        alert(`pretend we saved-to-persist the addition of the CostType '${costType.name}' of the item '${itemRow.item.description}'`); 
        itemRow.loadItemRowCostItems();
    }
    
    costItemRemoved(itemRow: ItemRow, costType: CostType) {
        delete(itemRow.item.costs[costType.code]);

         // TODO save the change to persist
         alert(`pretend we saved-to-persist the removal of the CostType '${costType.name}' of the item '${itemRow.item.description}'`); 
         itemRow.loadItemRowCostItems();
        }

    */    
}


// This is just an idea for testing collections, e.g managing special unique key fields on a collection
export class TestCollectionField<T> {
    constructor (private collection: T[], private match: (element: T, match: string | number) => boolean) {
    }

    public isUnique(item: T, value: string | number): boolean {
        for (const element of this.collection) {
            if (item !== element && this.match(element, value)) {
                return false;        
            }
        }
    
    return true;
    }


    public matching(value: string | number): T[] {
        const elements: T[] = [];
        for (const element of this.collection) {
            if (this.match(element, value))
                elements.push(element);
        }
    
    return elements;
    }
}
