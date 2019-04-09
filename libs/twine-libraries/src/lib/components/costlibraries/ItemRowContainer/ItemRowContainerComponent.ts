import { Component, Input, ViewChild } from "@angular/core"
import { TabsComponent } from "../../../common/tabs/TabsComponent"
// TODO: Uncomment when ready
//import { ItemRow } from "app/libraries/cost/CostLibraryComponent"

@Component({
    selector: "item-row-container",
    templateUrl: "./ItemRowContainerComponent.html",
    styleUrls: [
        "./ItemRowContainerComponent.css"
    ]
})
export class ItemRowContainerComponent {
    // Mainly for test
    @ViewChild(TabsComponent) tabsComp: TabsComponent;

  @Input() itemRow: ItemRow;

    get id() {
        return `irc${this.itemRow.estimateItem.id}`;
    }
}

// TODO: Use real ones
export class EstimateItem {
  constructor(private estimateId: number, public id: number = 0) {
  }
}

export class CostItem {
  constructor(private estimateId: number, public id: number = 0) {
  }
}

export class ItemRow {
  costItems: CostItem[] = [];
  constructor(public estimateItem: EstimateItem) { }
}
