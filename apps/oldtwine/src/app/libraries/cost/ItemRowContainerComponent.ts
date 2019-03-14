import { Component, Input, ViewChild } from "@angular/core"
import { ItemRow } from "app/libraries/cost/CostLibraryComponent"
import { TabsComponent } from "common/components/TabsComponent"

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
