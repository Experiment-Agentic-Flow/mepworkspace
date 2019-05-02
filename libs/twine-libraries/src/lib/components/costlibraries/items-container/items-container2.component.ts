import { Component, Input, ViewChild, OnInit } from "@angular/core"
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { CostTypeVM } from "apps/twineui/src/app/viewModel/costtype";
import { WbsVM as WbsItem } from "apps/twineui/src/app/viewModel/wbs";
import { ItemRow } from "../item-form-item-row/item-form-item-row.component";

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
    public testItemUniqueKey = new TestCollectionField<T>(this.itemRows, (itemRow: ItemRow, code: string) => itemRow.item.code === code);
    //public itemRowToEdit: ItemRow;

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

    itemRowButtonPushed(arg: {item: any, buttonId: string}) {
         console.log("button pushed: " + arg.buttonId);
    }
    
    get itemsHeight(): string {
        return "500px";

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
}

export class TestCollectionField<T> {
    constructor (private collection: T[], private match: (element: any, match: string | number) => T) {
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
