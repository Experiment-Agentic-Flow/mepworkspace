import { Component, Input, ViewChild } from "@angular/core"
import { TabsComponent } from "../../../common/tabs/TabsComponent"
import { LibraryItem } from '../../../containers/cost-library/cost-library.component';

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
    private _item: LibraryItem;

    //@Input() item: LibraryItem;
    @Input()
    set item(item: LibraryItem) {
      this._item = item;
    }
    get item(): LibraryItem { 
        return this._item; 
    }

    get id() {
        return `irc${this.item.id}`;
    }

    get description() {
        return this.item.description;
    }

    get isSelected() {
        return false;
    }

    get isExpanded() {
        return true;
    }
}
