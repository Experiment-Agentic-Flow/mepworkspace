import { Component, Input, ViewChild, OnInit } from "@angular/core"
import { Guid } from 'guid-typescript';
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { CostTypeVM } from "apps/twineui/src/app/viewModel/costtype";
import { ItemVM as Item } from "apps/twineui/src/app/viewModel/item";
import { CostVM as CostItem} from "apps/twineui/src/app/viewModel/cost";
import { CostTypeVM as CostType } from "apps/twineui/src/app/viewModel/costtype";
import { CostCenterVM as CostCenter } from "apps/twineui/src/app/viewModel/costcenter";
import { WbsTypeVM as WbsType } from "apps/twineui/src/app/viewModel/wbstype";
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
    public jobCostCategoryWbsItems: WbsItem[] = [];
    public formulas: {id: string, name: string}[] = [];

    ngOnInit() {
        const jobCostCategoryWbsType = this.library.wbsTypes.firstOrDefault(wt => wt.isJobCostCategory);
        
        if (jobCostCategoryWbsType)
            this.jobCostCategoryWbsItems = jobCostCategoryWbsType.wbses || [];

        // TODO: remove this mock data
        this.formulas.push({id: "1", name: "Slab Area"});
        this.formulas.push({id: "2", name: "Slab Volume"});
        this.buildItemRows();
    }


    buildItemRows() {
        this.itemRows.clear();
        this.library.items.forEach( item => {
            const itemRow = new ItemRow(item, this.systemCostTypes, this.library.wbsTypes, this.library.costCenters, this.jobCostCategoryWbsItems, this.formulas);
            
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


    public addItemRow(item: Item) {
        const itemRow = new ItemRow(item, this.systemCostTypes, this.library.wbsTypes, this.library.costCenters, this.jobCostCategoryWbsItems, this.formulas);
        
        this.itemRows.push(itemRow);
    }

    public filterCostCenters(costCenters?: CostCenter[]) {
        this.itemRows.forEach( itemRow => {
            itemRow.showTheseCostCenters(costCenters);
        });
    }
    
    public filterWbsTypes(wbsTypes?: WbsType[]) {
        this.itemRows.forEach( itemRow => {
            itemRow.showTheseWbsTypes(wbsTypes);
        });
    }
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
