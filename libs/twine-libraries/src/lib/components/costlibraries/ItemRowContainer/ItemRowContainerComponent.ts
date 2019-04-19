import { Component, Input, ViewChild } from "@angular/core"
import { TabsComponent } from "../../../common/tabs/TabsComponent"
import { ItemVM } from "apps/twineui/src/app/viewModel/item";
import { ItemColumn } from "../ItemsContainer/ItemsContainerComponent";
import { DxiConstantLineModule } from "devextreme-angular/ui/nested/constant-line-dxi";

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
        /*{field: "wbsType.name", name: "WBS", width: "200px"},*/
        {field: "code", name: "Code", width: "100px"},
        {field: "name", name: "Name", width: "300px"},
        /*{field: "unit", name: "Unit", width: "100px"},*/
    ]

    get id() {
        return `irc${this.item.id}`;
    }

    get wbsKeys() {
        return Object.keys(this.item.wbses);
    }

    // TODO: Need ItemRow as view model of ItemDto or move isSelected (and others) to ItemDto
    isSelected = false;

    onExpandCollapseClick() {
        this.isExpanded = !this.isExpanded;
        this.isSelected = true;
    }

    saveChange(field) {
        var cell = document.getElementById(this.item.id + "." + field);
        if (cell) {
            var before = this.item[field];
            var after = cell.innerHTML;
            if (before != after) {
                //todo: save the change
                if (!cell.innerText)
                    after = " ";
                //console.log(after);
                after = after.replace(/&lt;/g, "<");
                after = after.replace(/&gt;/g, ">");
                console.log(after);
                this.item[field] = after;
            }
        }
    }
}

export class WbsColumn {
    field: string;
    name: string;
    width: string;
}