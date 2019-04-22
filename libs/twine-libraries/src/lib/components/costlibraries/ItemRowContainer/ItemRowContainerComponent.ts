import { Component, Input, ViewChild } from "@angular/core"
import { TabsComponent } from "../../../common/tabs/TabsComponent"
import { ItemDto } from "apps/twineui/src/app/dto/item";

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

    @Input() item: ItemDto;

    get id() {
        return `irc${this.item.id}`;
    }

    get description() {
        return this.item.description;
    }

    // TODO: Need ItemRow as view model of ItemDto or move isSelected (and others) to ItemDto
    isSelected = false;

    onExpandCollapseClick() {
        this.isExpanded = !this.isExpanded;
        this.isSelected = true;
    }
}
