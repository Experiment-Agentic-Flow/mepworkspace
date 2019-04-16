import { Component, Input, ViewChild } from "@angular/core"
import { TabsComponent } from "../../../common/tabs/TabsComponent"
import { ItemVM } from "apps/twineui/src/app/viewModel/item";
import { ItemColumn } from "../ItemsContainer/ItemsContainerComponent";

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
    @Input() itemColumns: ItemColumn[];

    wbsColumns: WbsColumn[] = [
        {field: "wbsType.name", name: "WBS", width: "200px"},
        {field: "code", name: "Code", width: "100px"},
        {field: "name", name: "Name", width: "300px"},
        {field: "unit", name: "Unit", width: "100px"},
    ]

    get id() {
        return `irc${this.item.id}`;
    }

    get wbsKeys() {
        return Object.keys(this.item.wbses);
    }

    get isSelected() {
        return false;
    }
}

export class WbsColumn {
    field: string;
    name: string;
    width: string;
}