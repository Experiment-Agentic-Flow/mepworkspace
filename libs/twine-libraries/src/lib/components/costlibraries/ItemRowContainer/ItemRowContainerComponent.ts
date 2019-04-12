import { Component, Input, ViewChild } from "@angular/core"
import { TabsComponent } from "../../../common/tabs/TabsComponent"
import { ItemVM } from "apps/twineui/src/app/viewModel/item";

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

    isExpanded: boolean = false;

    @Input() item: ItemVM;

    get id() {
        return `irc${this.item.id}`;
    }

    get keys() {
        return Object.keys(this.item.wbses);
    }

    get description() {
        return this.item.description;
    }

    get isSelected() {
        var what = this.item.wbses.keys;
        return false;
    }
}
